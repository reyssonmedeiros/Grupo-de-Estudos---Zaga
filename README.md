# Grupo de Estudos — Zaga

Plataforma de grupos de estudo (Express 5 + MySQL). Este README cobre o **back-end (API JSON)**.
As páginas em `public/` ainda **não** estão ligadas à API (ver "Ligando a visão" no fim).

## Como rodar

```bash
npm install
cp .env.example .env          # preencha DB_* e SESSION_SECRET
mysql -u root -p < models/bd_zaga.sql
npm run dev                   # ou: npm start   -> http://localhost:3000
```

Banco criado **antes** da coluna `bio`? Rode uma vez:
`ALTER TABLE Usuario ADD COLUMN bio VARCHAR(500) NULL AFTER foto;`

`npm run test:repos` executa o script de teste dos repositórios (precisa do banco no ar).

## Estrutura

| Pasta | Papel |
|---|---|
| `server.js` | App Express: sessão, parsers, estáticos, rotas, erros |
| `routes/` | Mapeia URL + método → middlewares → controller |
| `controllers/` | Regras de negócio e permissões |
| `src/*Repository.js` | Acesso ao banco (SQL) |
| `middlewares/` | Login, validação (ajv), permissões de grupo, erros |
| `models/` | `bd_zaga.sql` (schema) e `schemas.js` (validação de entrada) |
| `public/` | Camada de visão (HTML/CSS) |

## Autenticação

Sessão por cookie (`zaga.sid`, HttpOnly, SameSite=Lax). Faça `POST /api/auth/login` e envie o cookie
nas próximas chamadas (no `fetch`: `credentials: 'same-origin'`). Sem login → `401`.

## Permissões

- **Membro**: ler grupo, membros, fórum e desafios; postar e comentar; sair do grupo.
- **Líder**: tudo do membro + editar grupo, promover/rebaixar/remover membros, gerenciar desafios, excluir posts e comentários de qualquer um.
- **Criador** (líder original): único que exclui o grupo; seu cargo é fixo e ele não pode sair.
- **Editar** post/comentário: só o autor. **Perfil, disciplinas e sessões de estudo**: só o próprio dono.

## Endpoints (`/api`)

Erros: `{ "erro": "mensagem" }`; validação: `400` com `"detalhes": [{ "campo", "mensagem" }]`.
Sucesso: objeto nomeado (`{ "grupo": ... }`) ou `204` sem corpo.

| Método e rota | Quem | Corpo |
|---|---|---|
| `POST /auth/login` | público | `email`, `senha` |
| `POST /auth/logout` · `GET /auth/me` | — · logado | |
| `POST /usuarios` (cadastro) | público | `nome`, `email`, `nascimento` (AAAA-MM-DD), `senha`, `foto?`, `bio?` |
| `GET /usuarios` · `GET /usuarios/:id` | logado | |
| `PUT /usuarios/:id` · `DELETE /usuarios/:id` | próprio | `nome?`, `nascimento?`, `foto?`, `bio?` |
| `GET /grupos` · `GET /grupos/meus` · `GET /grupos/:idgrupo` | logado | |
| `POST /grupos` | logado | `nome`, `descricao?` |
| `POST /grupos/entrar` | logado | `codigo` |
| `PUT /grupos/:idgrupo` · `DELETE /grupos/:idgrupo` | líder · criador | `nome?`, `descricao?` |
| `GET /grupos/:idgrupo/membros` | membro | |
| `PATCH /grupos/:idgrupo/membros/:id/cargo` | líder | `cargo`: `lider`\|`membro` |
| `DELETE /grupos/:idgrupo/membros/:id` | líder, ou o próprio (sair) | |
| `GET·POST /disciplinas` · `GET·PUT·DELETE /disciplinas/:id` | dono | `nome` |
| `GET·POST /sessoes` · `GET·PUT·DELETE /sessoes/:id` | dono | `disciplina`, `data?`, `horainicio?`, `horatermino?` (HH:MM), `observacao?` |
| `GET·POST /grupos/:idgrupo/posts` | membro | `topico`, `mensagem` |
| `GET·PUT·DELETE /posts/:id` | membro · autor · autor ou líder | `topico?`, `mensagem?` |
| `GET·POST /posts/:id/comentarios` | membro | `mensagem` |
| `PUT·DELETE /comentarios/:id` | autor · autor ou líder | `mensagem` |
| `GET /grupos/:idgrupo/desafios` | membro | |
| `POST /grupos/:idgrupo/desafios` | líder | `titulo`, `mensagem?`, `prazodata?` |
| `GET /desafios/:id` | membro | |
| `PUT /desafios/:id` · `POST /desafios/:id/expirar` · `DELETE /desafios/:id` | líder | `titulo?`, `mensagem?`, `prazodata?` |

Notas: `:id` em `/membros/:id` é o id da linha em `Membro` (não do usuário). Desafios com `prazodata`
anterior a hoje viram `expirado` automaticamente ao serem lidos. O código de convite só aparece para membros.

## Ligando a visão (pendente — nada em `public/` foi alterado)

| Tela | O que falta |
|---|---|
| `cadastro.html` | inputs sem `name`; `id="dataNascimento"` → campo `nascimento`; `bio` já é aceito |
| `login.html` | `action="aluno.html"` sem método; ids `loginEmail`/`loginSenha` → `email`/`senha` |
| `forum.html` | textarea `id="comentario"` → campo `mensagem` |
| todas | dados ainda são texto fixo no HTML; precisam de `fetch` à API |

`validacoes.js` e `formularios.js` ficam na raiz e são servidos pelo `server.js` em `/validacoes.js` e `/formularios.js`.
Atenção: `validacoes.js` chama `getElementById('nome')` sem checar `null`, então gera erro de console em `login.html`/`forum.html`.
