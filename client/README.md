# ChayerCup Client — JavaScript Version

This client is intentionally JavaScript-only. Its purpose is to make React architecture, authentication, API flow, Socket.IO flow, and feature organization easy to study before TypeScript is introduced.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run format:check
npm run check
npm run build
```

## Source architecture

- `app/` — application composition, layouts, routing
- `features/` — code owned by a business feature
- `shared/` — reusable infrastructure and UI used across features
- `styles/` — application-level CSS

All images are intentionally disabled with `src={'image'}` in this learning version.
