<p align="center"><img src="./assets/banner.svg" alt="TaskTrack — Full-Stack Task Manager" width="100%" /></p>

<div align="center">

# TaskTrack

**Aplicação fullstack de gerenciamento pessoal de tarefas com autenticação JWT, filtros dinâmicos, reordenação e interface React + MongoDB.**

[![CI](https://github.com/JorgeBublitz/TaskTrack/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeBublitz/TaskTrack/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Zod](https://img.shields.io/badge/Zod-3-3E67B1?style=flat-square&logo=zod&logoColor=white)](https://zod.dev/)

[Visão Geral](#visão-geral) · [Funcionalidades](#funcionalidades) · [Arquitetura](#arquitetura) · [Endpoints](#principais-endpoints) · [Segurança](#segurança--qualidade) · [Como Rodar](#como-rodar)

</div>

---

## Visão Geral

O **TaskTrack** é um monorepo fullstack composto por uma API REST em Node.js/Express 5 com MongoDB (Mongoose) e uma SPA em React 19 + Vite 8. O projeto foi desenvolvido para organizar tarefas individuais com controle de status, prioridade, prazo de entrega, tags e edição de perfil do usuário autenticado.

## Funcionalidades

- **Autenticação e Perfil:** cadastro, login com emissão de token JWT (expiração de 7 dias), consulta e edição de nome/e-mail do perfil autenticado.
- **Gestão Completa de Tarefas:** criação, listagem, detalhamento por ID, edição parcial (`PATCH`) e exclusão de tarefas vinculadas exclusivamente ao usuário autenticado.
- **Classificação e Organização:** suporte a status (`pending`, `in_progress`, `done`), prioridade (`low`, `medium`, `high`), data de vencimento (`dueDate`), tags e reordenação em lote (`PATCH /api/tasks/reorder`).
- **Painel Interativo (Frontend):** indicadores de tarefas concluídas com barra de progresso, contagem de tarefas de alta prioridade em aberto e atrasadas, filtros combinados por status, prioridade e tag, modal de confirmação de exclusão e alternância entre tema claro e escuro.

## Arquitetura

```mermaid
flowchart LR
    Client["SPA React 19 + Vite 8\n(localhost:5173)"] -->|HTTP/JSON + Bearer JWT| API["API Express 5 + TS\n(localhost:3000)"]
    API --> MW["Helmet · CORS · requireAuth"]
    MW --> Ctrl["Controllers + Zod Schemas"]
    Ctrl --> ODM["Mongoose ODM\n(User, Task)"]
    ODM --> DB[("MongoDB 7\nDocker :27018")]
```

```text
TaskTrack/
├── backend/
│   ├── docker-compose.yml        # Container MongoDB 7 (porta 27018)
│   └── src/
│       ├── config/               # Validação de variáveis de ambiente e conexão MongoDB
│       ├── controllers/          # authController, taskController
│       ├── middlewares/          # requireAuth (JWT)
│       ├── models/               # Schemas Mongoose (User, Task)
│       ├── routes/               # authRoutes, taskRoutes
│       ├── schemas/              # Validação com Zod (authSchema, taskSchema)
│       ├── app.ts                # Middlewares globais e registro de rotas
│       └── server.ts             # Inicialização da API
└── frontend/
    └── src/
        ├── components/           # TaskCard, TaskForm, ProfilePanel, ConfirmDialog, Dropdown
        ├── contexts/             # AuthContext, ThemeContext
        ├── pages/                # AuthPage, DashboardPage
        └── services/             # Cliente HTTP (api.ts)
```

## Principais Endpoints

| Método | Rota | Autenticação | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | Pública | Verifica disponibilidade da API (`{ "status": "ok" }`) |
| `POST` | `/api/auth/register` | Pública | Cadastra novo usuário |
| `POST` | `/api/auth/login` | Pública | Autentica usuário e retorna token JWT |
| `GET` | `/api/auth/profile` | Bearer JWT | Retorna dados do perfil autenticado |
| `PATCH` | `/api/auth/profile` | Bearer JWT | Atualiza nome e/ou e-mail do usuário autenticado |
| `POST` | `/api/tasks` | Bearer JWT | Cria uma nova tarefa |
| `GET` | `/api/tasks` | Bearer JWT | Lista tarefas do usuário (filtros opcionais: `status`, `priority`, `tag`) |
| `PATCH` | `/api/tasks/reorder` | Bearer JWT | Atualiza a ordem (`position`) das tarefas em lote via `bulkWrite` |
| `GET` | `/api/tasks/:id` | Bearer JWT | Busca uma tarefa específica do usuário |
| `PATCH` | `/api/tasks/:id` | Bearer JWT | Atualiza campos de uma tarefa existente |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Remove uma tarefa do usuário (`204 No Content`) |

## Segurança & Qualidade

- **Proteção de Credenciais:** senhas armazenadas com hash `bcryptjs` (custo 12) e campo `passwordHash` oculto por padrão no schema Mongoose (`select: false`).
- **Autenticação e Isolamento de Dados (Anti-IDOR):** middleware `requireAuth` valida o token JWT e todas as consultas/alterações de tarefas filtram por `userId: req.userId`, além de validar `Types.ObjectId.isValid`.
- **Validação de Entrada:** schemas Zod aplicados em cadastro, login, perfil, criação/edição, filtros e reordenação de tarefas.
- **Hardening HTTP e Configuração:** cabeçalhos de segurança com `helmet`, CORS restrito às origens configuradas (`CLIENT_URL`, `localhost:5173`, `127.0.0.1:5173`) e falha rápida na inicialização caso `MONGO_URL` ou `JWT_SECRET` não estejam definidos.
- **Qualidade de Código:** tipagem estrita com TypeScript (`npm run typecheck` no backend e `tsc -b` no frontend) e linting com ESLint 9 em ambos os pacotes.

## Como Rodar

### Pré-requisitos

- Node.js 20+ e npm
- Docker e Docker Compose (para o MongoDB)

### 1. Subir o MongoDB com Docker

```bash
cd backend
docker compose up -d
```

> O `backend/docker-compose.yml` expõe o MongoDB 7 na porta `27018` (`27018:27017`).

### 2. Configurar e executar o Backend

```bash
cd backend
cp .env.example .env
# Ajuste MONGO_URL e JWT_SECRET no arquivo .env
npm install
npm run dev
```

A API ficará disponível em `http://localhost:3000` (health check em `http://localhost:3000/health`).

### 3. Configurar e executar o Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A interface ficará disponível em `http://localhost:5173`.

### Scripts úteis

| Diretório | Comando | Descrição |
| :--- | :--- | :--- |
| `backend/` | `npm run dev` | Inicia API em modo desenvolvimento (`ts-node-dev`) |
| `backend/` | `npm run typecheck` | Verifica tipos TypeScript sem emitir arquivos |
| `backend/` | `npm run lint` | Executa ESLint |
| `backend/` | `npm run build` / `npm start` | Compila com `tsc` e executa `dist/server.js` |
| `frontend/` | `npm run dev` | Inicia servidor Vite (`http://localhost:5173`) |
| `frontend/` | `npm run build` | Executa `tsc -b && vite build` |
| `frontend/` | `npm run lint` | Executa ESLint |

---

Desenvolvido por Jorge Bublitz

