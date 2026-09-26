# TaskTrack

Gerenciador de tarefas full-stack: autenticação, prioridades, tags, prazos e
reordenação por arrastar-e-soltar, com painel próprio de perfil e tema
claro/escuro.

Projeto pessoal baseado na ideia ["Gerenciador de Tarefas (To-do List)"](https://www.hashtagtreinamentos.com/projetos-full-stack)
da lista de projetos full-stack da Hashtag Treinamentos.

## Funcionalidades

- Cadastro e login com JWT
- CRUD de tarefas: título, descrição, prazo, prioridade, status e tags
- Reordenação de tarefas (arrastar-e-soltar, persistida no backend)
- Filtros por status, prioridade e tag
- Painel com estatísticas (concluídas, atrasadas, alta prioridade em aberto)
- Edição de perfil (nome e e-mail)
- Tema claro/escuro persistido no navegador

## Stack

| Camada | Tecnologias |
| --- | --- |
| Backend | Node.js, TypeScript, Express 5, MongoDB/Mongoose, JWT, Zod, bcrypt |
| Frontend | React, TypeScript, Vite |
| Banco | MongoDB (via Docker) |

## Como rodar

**Pré-requisitos:** Node.js 20+, Docker.

### 1. Banco de dados

```bash
cd backend
docker compose up -d
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # ajuste JWT_SECRET e a senha do Mongo se quiser
npm run dev
```

A API sobe em `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

O app sobe em `http://localhost:5173`.

## Scripts úteis

```bash
# backend
npm run typecheck   # tsc --noEmit
npm run lint         # eslint .
npm run build         # compila pra dist/

# frontend
npm run build         # tsc -b && vite build
```

## Estrutura

```
backend/
├── src/
│   ├── controllers/   # regras de cada rota (auth, tarefas)
│   ├── middlewares/   # autenticação JWT
│   ├── models/         # esquemas Mongoose (User, Task)
│   ├── routes/          # definição das rotas Express
│   ├── schemas/         # validação de entrada com Zod
│   └── config/           # variáveis de ambiente e conexão com o banco
frontend/
├── src/
│   ├── components/    # peças reutilizáveis (card, dropdown, diálogo...)
│   ├── contexts/        # autenticação e tema
│   ├── pages/             # telas (login/cadastro, painel)
│   └── services/         # chamadas à API
```

## Licença

MIT — veja [LICENSE](LICENSE).
