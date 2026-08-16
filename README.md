# ChayerCup Live Chat

ChayerCup is a React + TypeScript client with an Express + Socket.IO + MongoDB server.
The client is organized by feature and uses strict TypeScript contracts for authentication,
HTTP requests, Socket.IO events, users, and messages. The server intentionally remains
JavaScript.

## Project structure

```text
livechat-professional/
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── chat/
│   │   │   └── marketing/
│   │   ├── shared/
│   │   ├── styles/
│   │   └── main.tsx
│   └── ...tooling files
├── server/
│   ├── src/
│   │   ├── auth/
│   │   ├── config/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── socket/
│   │   └── server.js
│   └── .env.example
└── REFACTOR_GUIDE.md
```

## Setup

### Server

1. Copy `server/.env.example` to `server/.env`.
2. Fill in `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET`.
3. Run:

```bash
cd server
npm install
npm run dev
```

### Client

1. Copy `client/.env.example` to `client/.env` if the API is not running on the default URL.
2. Run:

```bash
cd client
npm install
npm run dev
```

## Quality commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm run check
npm run build
```

`npm run build` performs TypeScript type checking before the Vite production build.

## Important

Read `REFACTOR_GUIDE.md` before extending the project. It explains why the tree is
structured this way, how the TypeScript contracts work, how authentication and sockets
flow through the application, and what should be improved next.
