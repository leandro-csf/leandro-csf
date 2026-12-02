## Leandro Cesar

Desenvolvedor full stack especializado em **automação de coleta de dados**. Construo crawlers que transformam portais públicos, painéis de BI e e-commerces em bases consultáveis, com agendamento, monitoramento e alertas, rodando em produção todos os dias.

Meus projetos ficam em repositórios privados. Os números desta página são calculados automaticamente a partir deles.

## 🕷️ Crawlers em números

| Projetos de coleta | Fontes monitoradas | Commits nos crawlers (últimos 12 meses) | Última atualização |
|:---:|:---:|:---:|:---:|
| **12** | **79+** | **386** | **02/12/2026** |

## ⚙️ Como eu construo um crawler

- **Um manifesto por fonte.** Cron, timeout, retries, taxa de requisição e concorrência ficam declarados e são medidos contra a plataforma real, não chutados.
- **Sondar antes de coletar.** Antes de escrever o crawler, testo a fonte com uma sonda para descobrir formato, limites e pontos de quebra.
- **Coleta incremental.** Cursor, checkpoint e modo `--backfill`. Hash `sha256` do conteúdo para não duplicar e para saber o que mudou.
- **HTTP quando dá, navegador quando precisa.** Requisição direta e parsing de HTML primeiro. Navegador automatizado para painéis, exportações e páginas que dependem de JavaScript.
- **Um modelo canônico.** Cada fonte é normalizada para o mesmo schema no PostgreSQL, com busca textual (`tsvector`, `pg_trgm`) e contrato de schema checado antes de rodar.
- **Operação de verdade.** Painel admin que lê os manifestos e monta o agendamento, logs por execução, alertas no Telegram, systemd/PM2/Docker e CI/CD com ambientes de produção e homologação.
- **Respeito às fontes.** Leio `robots.txt` e termos de uso, controlo o ritmo e uso a API oficial sempre que ela existe.

## 📡 O que eu coleto

**Dados públicos** · 6 projetos · 58+ fontes · 261 commits em 12 meses  
Portais de transparência, sistemas de governo, painéis de BI e publicações oficiais, normalizados em bases únicas e consultáveis.

**Mercado e e-commerce** · 6 projetos · 21+ fontes · 125 commits em 12 meses  
Preços, ofertas e vagas, com histórico próprio para detectar mudanças reais e alertas automáticos.

## 🧩 Além dos crawlers

Uso os dados coletados em produtos: buscadores, painéis de indicadores, assistentes com IA sobre documentos próprios (RAG com pgvector) e SaaS para pequenos negócios. Também mantenho sistemas legados onde não dá para atualizar nada.

## 🧰 Tecnologias

**Linguagens nos meus crawlers** (por volume de código)

```text
JavaScript   ███████████████████░░░░░░  74,4%
TypeScript   ████░░░░░░░░░░░░░░░░░░░░░  17,6%
Python       ██░░░░░░░░░░░░░░░░░░░░░░░   6,8%
Shell        █░░░░░░░░░░░░░░░░░░░░░░░░   1,1%
PLpgSQL      █░░░░░░░░░░░░░░░░░░░░░░░░   0,1%
```

**Coleta e automação**

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white) ![Puppeteer](https://img.shields.io/badge/Puppeteer-40B5A4?style=for-the-badge&logo=puppeteer&logoColor=white) ![Selenium](https://img.shields.io/badge/Selenium-43B02A?style=for-the-badge&logo=selenium&logoColor=white) ![Pandas](https://img.shields.io/badge/Pandas-150458?style=for-the-badge&logo=pandas&logoColor=white) ![Telegram](https://img.shields.io/badge/Telegram_Bots-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)

**Back-end e dados**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white) ![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)

**Infra e entrega**

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![Linux](https://img.shields.io/badge/Linux-FCC624?style=for-the-badge&logo=linux&logoColor=black) ![GitHub_Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white) ![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)

---

<sub>Atualizado automaticamente em 02/12/2026 a partir dos repositórios. Gerador em <code>scripts/build-readme.mjs</code>.</sub>
