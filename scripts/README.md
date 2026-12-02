# Gerador do README do perfil

O `README.md` da raiz é gerado automaticamente. Para mudar o perfil, edite estes arquivos, nunca o `README.md`:

- `README.template.md`: o texto;
- `profile.config.json`: as categorias e a descrição geral de cada uma.

## Como funciona

`scripts/build-readme.mjs` consulta a API do GitHub para cada repositório da lista de projetos. De cada um, ele lê:

- os commits dos últimos 12 meses;
- a data do último push;
- as linguagens;
- quando `countManifests` está ligado, quantos `manifest.json` existem (o número real de fontes).

O README mostra só os totais gerais e os totais de cada categoria. Nenhum nome de projeto, repositório ou fonte aparece.

## Lista de projetos (fora do repositório público)

A lista fica fora deste repositório, que é público:

- **localmente:** no arquivo `projects.local.json`, que o git ignora;
- **no GitHub Actions:** no secret `PROFILE_PROJECTS`, com o mesmo JSON.

Formato:

```json
[{ "group": "publico", "repo": "dono/nome", "sources": 3, "countManifests": false }]
```

Use `"repo": null` para um projeto sem repositório remoto. Ele entra só na contagem de projetos e de fontes.

## Secrets do repositório

Cadastre os dois em Settings → Secrets and variables → Actions:

- **`PROFILE_TOKEN`:** token com leitura dos repositórios privados da lista, incluindo os de organizações. Pode ser um token *classic* com escopo `repo`, ou um *fine-grained* por dono com `Metadata: read` e `Contents: read`.
- **`PROFILE_PROJECTS`:** o conteúdo do `projects.local.json`.

Se faltar um dos dois, o workflow mantém o README atual.

## Rodar localmente

```powershell
$env:GH_TOKEN = (gh auth token); node scripts/build-readme.mjs
```
