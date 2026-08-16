# ChayerCup Client

The client uses React, Vite, TypeScript, React Router, Axios, Socket.IO Client,
Tailwind CSS, daisyUI, and GSAP.

The codebase follows a feature-oriented structure:

- `app/` — application composition, layouts, and routing.
- `features/` — business features such as authentication, chat, and marketing.
- `shared/` — reusable infrastructure with no ownership by a single feature.
- `styles/` — global Tailwind/daisyUI configuration.
- `assets/` — static imported assets.

TypeScript is configured in strict mode. Run `npm run typecheck` independently from
Vite because Vite transpiles TypeScript but does not perform full type checking.

See the root `REFACTOR_GUIDE.md` for the detailed architecture explanation.
