#!/usr/bin/env node
// Gera o README.md do perfil a partir de README.template.md + profile.config.json,
// com dados reais lidos da API do GitHub (inclusive de repositórios privados).
//
// A lista de repositórios NÃO fica neste repositório público. Ela vem de:
//   1. a variável de ambiente PROFILE_PROJECTS (JSON), usada no GitHub Actions; ou
//   2. o arquivo projects.local.json (ignorado pelo git), usado localmente.
// Formato: [{ "group": "publico", "repo": "dono/nome" | null, "sources": 3, "countManifests": false }]
//
// O README mostra só totais por categoria: nenhum nome de projeto, repositório ou fonte.
//
// Uso:  GH_TOKEN=<token> node scripts/build-readme.mjs

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const API = 'https://api.github.com';

const config = JSON.parse(await readFile(path.join(ROOT, 'profile.config.json'), 'utf8'));
const template = await readFile(path.join(ROOT, 'README.template.md'), 'utf8');

async function loadProjectList() {
  if (process.env.PROFILE_PROJECTS?.trim()) return JSON.parse(process.env.PROFILE_PROJECTS);
  try {
    return JSON.parse(await readFile(path.join(ROOT, 'projects.local.json'), 'utf8'));
  } catch {
    return null;
  }
}

async function gh(url, { raw = false } = {}) {
  const res = await fetch(url.startsWith('http') ? url : API + url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'profile-readme-builder',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  if (raw) return res;
  if (!res.ok) throw Object.assign(new Error(`${res.status}`), { status: res.status });
  return res.json();
}

// Conta commits no branch padrão desde `since` com uma única requisição:
// per_page=1 faz o número da última página ser o total.
async function countCommits(repo, since) {
  const res = await gh(`/repos/${repo}/commits?per_page=1&since=${since.toISOString()}`, { raw: true });
  if (res.status === 409) return 0; // repositório vazio
  if (!res.ok) throw Object.assign(new Error(`${res.status}`), { status: res.status });
  const last = (res.headers.get('link') || '').match(/[?&]page=(\d+)>; rel="last"/);
  if (last) return Number(last[1]);
  return (await res.json()).length;
}

async function countManifests(repo, branch) {
  const tree = await gh(`/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  return tree.tree.filter(
    (n) => n.type === 'blob' && n.path.endsWith('manifest.json') && !n.path.includes('node_modules'),
  ).length;
}

async function loadRepo(project, index, since) {
  if (!project.repo) return null;
  try {
    const info = await gh(`/repos/${project.repo}`);
    const [commits, languages, manifests] = await Promise.all([
      countCommits(project.repo, since),
      gh(`/repos/${project.repo}/languages`),
      project.countManifests ? countManifests(project.repo, info.default_branch) : null,
    ]);
    return { pushedAt: new Date(info.pushed_at), commits, languages, manifests };
  } catch (err) {
    // Sem o nome do repositório no log: os logs do Actions de um repo público são públicos.
    console.warn(`! sem acesso ao projeto #${index + 1} (${err.status ?? err.message}); usando só os números da lista`);
    return null;
  }
}

const fmtDate = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: config.timezone });
const fmtInt = (n) => n.toLocaleString('pt-BR');

const list = await loadProjectList();
if (!list?.length) {
  console.warn('! lista de projetos não encontrada (PROFILE_PROJECTS ou projects.local.json); README.md mantido como está.');
  process.exit(0);
}

const now = new Date();
const since = new Date(now.getTime() - config.commitWindowDays * 86400_000);
const projects = await Promise.all(list.map(async (p, i) => ({ ...p, live: await loadRepo(p, i, since) })));

// Sem acesso a nenhum repositório (ex.: secret PROFILE_TOKEN ausente ou expirado),
// mantém o README atual em vez de trocar os números reais por "—".
if (projects.some((p) => p.repo) && !projects.some((p) => p.live)) {
  console.warn('! nenhum repositório acessível; README.md mantido como está. Verifique o secret PROFILE_TOKEN.');
  process.exit(0);
}

// Fontes: usa a contagem real de manifest.json quando configurada e acessível.
const sourcesOf = (p) => (p.live?.manifests ? p.live.manifests : p.sources);
const summarize = (ps) => {
  const live = ps.filter((p) => p.live);
  return {
    count: ps.length,
    sources: ps.reduce((s, p) => s + sourcesOf(p), 0),
    commits: live.reduce((s, p) => s + p.live.commits, 0),
    hasLive: live.length > 0,
    lastPush: live.reduce((m, p) => (p.live.pushedAt > m ? p.live.pushedAt : m), new Date(0)),
  };
};

const total = summarize(projects);
const windowLabel = config.commitWindowDays === 365 ? '12 meses' : `${config.commitWindowDays} dias`;
const stats = [
  `| Projetos de coleta | Fontes monitoradas | Commits nos crawlers (últimos ${windowLabel}) | Última atualização |`,
  '|:---:|:---:|:---:|:---:|',
  `| **${total.count}** | **${fmtInt(total.sources)}+** | **${total.hasLive ? fmtInt(total.commits) : '—'}** | **${total.hasLive ? fmtDate(total.lastPush) : '—'}** |`,
].join('\n');

const groupsMd = config.groups
  .map((g) => {
    const s = summarize(projects.filter((p) => p.group === g.id));
    if (!s.count) return null;
    const parts = [`${s.count} ${s.count === 1 ? 'projeto' : 'projetos'}`, `${fmtInt(s.sources)}+ fontes`];
    if (s.hasLive) parts.push(`${fmtInt(s.commits)} commits em ${windowLabel}`);
    return `**${g.title}** · ${parts.join(' · ')}  \n${g.summary}`;
  })
  .filter(Boolean)
  .join('\n\n');

// Linguagens somadas (bytes) de todos os repositórios de crawler acessíveis.
// Marcação e estilo ficam de fora: vêm de painéis e relatórios, não da coleta.
const IGNORED_LANGS = new Set(['HTML', 'CSS', 'SCSS', 'Less', 'Dockerfile', 'Batchfile']);
const langBytes = {};
for (const p of projects.filter((p) => p.live))
  for (const [lang, b] of Object.entries(p.live.languages))
    if (!IGNORED_LANGS.has(lang)) langBytes[lang] = (langBytes[lang] || 0) + b;
const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0);
const languages = totalBytes
  ? '```text\n' +
    Object.entries(langBytes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([lang, b]) => {
        const pct = (100 * b) / totalBytes;
        const bar = '█'.repeat(Math.max(1, Math.round(pct / 4))).padEnd(25, '░');
        return `${lang.padEnd(12)} ${bar} ${pct.toFixed(1).replace('.', ',').padStart(5)}%`;
      })
      .join('\n') +
    '\n```'
  : '_Disponível quando o gerador roda com acesso aos repositórios._';

const readme = template
  .replace('{{STATS}}', stats)
  .replace('{{PROJECTS}}', groupsMd)
  .replace('{{LANGUAGES}}', languages)
  .replace('{{UPDATED_AT}}', fmtDate(now));

await writeFile(path.join(ROOT, 'README.md'), readme);
console.log(`README.md gerado: ${total.count} projetos, ${total.sources} fontes, ${total.commits} commits.`);
