# ChayerCup — JavaScript Architecture Refactor

This version intentionally uses **JavaScript only** on both client and server so the application architecture and development workflow can be learned before TypeScript is introduced.

## What this version focuses on

- Feature-oriented React structure
- Clear application/router/layout separation
- Centralized authentication lifecycle
- Centralized Axios client and refresh-token handling
- Authenticated Socket.IO connections
- Real conversation history rather than mixed messages
- Optimistic message UI with acknowledgement states
- Safe user API responses
- Environment-based configuration
- Consistent effect cleanup
- ESLint + Prettier development workflow
- JavaScript server kept modular and easy to follow

## Image rule in this learning version

All rendered image sources are intentionally written as:

```jsx
src={'image'}
```

The image elements are also hidden so the application does not display or fetch those images while the development structure is being studied.

## Structure

```text
livechat-javascript-refactor/
├── client/
│   └── src/
│       ├── app/
│       ├── features/
│       │   ├── auth/
│       │   ├── chat/
│       │   └── marketing/
│       ├── shared/
│       ├── styles/
│       └── main.jsx
├── server/
│   └── src/
│       ├── auth/
│       ├── config/
│       ├── db/
│       ├── middleware/
│       ├── routes/
│       ├── socket/
│       ├── app.js
│       └── server.js
└── JAVASCRIPT_REFACTOR_GUIDE.md
```

## Client setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Useful checks:

```bash
npm run lint
npm run format:check
npm run check
npm run build
```

## Server setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill the server `.env` with your own MongoDB URI and JWT secrets. Do not reuse credentials that were previously committed or shared.

## Recommended learning order

1. `client/src/main.jsx`
2. `client/src/app/App.jsx`
3. `client/src/app/routes/AppRouter.jsx`
4. `client/src/app/layouts/SiteLayout.jsx`
5. `client/src/features/auth/`
6. `client/src/shared/api/httpClient.js`
7. `client/src/features/chat/`
8. `server/src/server.js`
9. `server/src/app.js`
10. `server/src/routes/`
11. `server/src/socket/chatSocket.js`

Read `JAVASCRIPT_REFACTOR_GUIDE.md` for the complete before/after explanation and development workflows.
