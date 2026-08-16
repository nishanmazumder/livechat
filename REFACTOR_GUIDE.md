# ChayerCup Professional TypeScript Refactor Guide

## 1. Purpose of this refactor

This refactor has two goals:

1. Turn the frontend into a genuinely TypeScript-driven React application instead of a
   JavaScript application with TypeScript syntax added on top.
2. Make the codebase easier to understand, extend, test, and maintain as the project grows.

The server remains JavaScript, as requested. However, some JavaScript server code was
restructured and corrected because frontend types are only useful when they describe a
stable server contract.

A professional TypeScript application is not created by adding `: string`, `: JSX.Element`,
or `interface` everywhere. The important work is modeling the data correctly at the
boundaries of the system and then allowing TypeScript to infer safe types inside the
implementation.

---

## 2. Main problems in the previous TypeScript conversion

The previous client had `.tsx` files, but the architecture was still largely JavaScript-first.
The following issues were especially important.

### 2.1 Mixed JavaScript and TypeScript entry points

The client entry file was still `main.jsx`, while `App.tsx` imported modules with `.js` and
`.jsx` suffixes even though those files had been converted to TypeScript.

This defeats one of the main benefits of TypeScript: the module graph should be internally
consistent and checked by the compiler.

The refactor now uses:

```text
src/main.tsx
src/app/App.tsx
```

and extensionless application imports such as:

```ts
import AppRouter from './routes/AppRouter';
```

### 2.2 `any` at the most important boundary

The old authentication context contained:

```ts
socket: any;
login: (crendential: any) => Promise<boolean>;
```

`any` disables TypeScript exactly where strong types matter most: authentication and
real-time communication.

The new code defines exact contracts for login credentials, authenticated users, messages,
Socket.IO events, acknowledgements, and API responses.

### 2.3 Invalid state modeling

The old code represented a logged-out user as an empty object:

```ts
const [user, setUser] = useState<User>({});
```

and later attempted:

```ts
setUser([]);
```

This is a modeling problem, not merely a syntax problem.

An authenticated user either exists or does not exist. The new type expresses that directly:

```ts
const [user, setUser] = useState<AuthUser | null>(null);
```

This is a fundamental TypeScript lesson: **make invalid states difficult or impossible to
represent**.

### 2.4 IDs had conflicting types

Dummy messages used numeric IDs while MongoDB users use string ObjectIds. That produced
components where `number`, `string`, `null`, and optional values were mixed together.

The refactor introduces a domain alias:

```ts
export type UserId = string;
```

Every frontend user and message now uses the same ID representation.

### 2.5 Types were local and duplicated

Message and user types were defined inside page/component files. This makes it easy for the
same domain entity to gain several incompatible definitions.

The refactor centralizes feature contracts:

```text
features/chat/types/chat.types.ts
features/auth/types/auth.types.ts
```

The goal is not to create one giant global `types.ts`. Types belong to the feature that owns
the concept.

### 2.6 Effects were unstable

The old chat socket effect depended on:

```ts
[user, receiver, messages]
```

Every message changed `messages`, which caused Socket.IO listeners to be removed and added
again. This is a common React effect bug.

The new implementation registers named handlers, unregisters those exact handlers, and
only depends on values that actually change the subscription.

### 2.7 Registration and authentication contracts did not match the server

Registration sent no form payload. Login used the misspelled wrapper `crendential`, while
registration tried to call `login()` using an authentication token even though `login()`
expected credentials.

The new flow has explicit request types:

```ts
interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterInput extends LoginCredentials {
  username: string;
}
```

and the server accepts those same shapes directly.

### 2.8 The Axios refresh interceptor could recurse

The old request interceptor detected an expired access token and called `/refresh` through
the same Axios instance. That refresh request could itself pass through the interceptor and
attempt another refresh.

The new HTTP layer uses two Axios instances:

- `apiClient` for normal authenticated application traffic.
- `refreshClient` for the refresh request itself.

This is a good example of using architecture to remove an entire class of runtime bugs.

---

## 3. New project tree

```text
client/src/
├── app/
│   ├── App.tsx
│   ├── layouts/
│   │   └── SiteLayout.tsx
│   └── routes/
│       └── AppRouter.tsx
│
├── assets/
│   └── ...images
│
├── features/
│   ├── auth/
│   │   ├── api/
│   │   │   └── auth.api.ts
│   │   ├── components/
│   │   │   └── AuthPageShell.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   └── types/
│   │       └── auth.types.ts
│   │
│   ├── chat/
│   │   ├── api/
│   │   │   └── users.api.ts
│   │   ├── components/
│   │   │   ├── ChatPanel.tsx
│   │   │   ├── RoomList.tsx
│   │   │   ├── UserDetails.tsx
│   │   │   └── UserList.tsx
│   │   ├── hooks/
│   │   │   └── useChatSocket.ts
│   │   ├── pages/
│   │   │   └── ChatPage.tsx
│   │   └── types/
│   │       └── chat.types.ts
│   │
│   └── marketing/
│       ├── components/
│       └── pages/
│
├── shared/
│   ├── api/
│   │   └── httpClient.ts
│   ├── components/
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   └── ProtectedRoute.tsx
│   ├── config/
│   │   └── env.ts
│   ├── lib/
│   │   ├── error.ts
│   │   ├── jwt.ts
│   │   └── tokenStorage.ts
│   └── types/
│       └── api.types.ts
│
├── styles/
│   └── index.css
├── main.tsx
└── vite-env.d.ts
```

### Why feature-based organization?

A folder structure should answer a simple question: **where should I make a change?**

In the old structure, a chat feature touched `Pages`, `components`, `context`, `utils`, and
`types`. The developer had to move across several unrelated technical folders.

In the new structure, most chat work happens under:

```text
features/chat/
```

Most authentication work happens under:

```text
features/auth/
```

This is called vertical or feature-oriented organization. It scales better because a feature
owns its UI, API adapters, hooks, and types.

### What belongs in `shared/`?

Only code that is not owned by one business feature should go into `shared/`.

Examples:

- the configured Axios client;
- environment configuration;
- generic token storage;
- generic error conversion;
- application-wide Header/Footer.

Do not put everything reusable into `shared/` immediately. A component should normally stay
inside a feature until at least two features genuinely need it.

---

## 4. The TypeScript strategy

## 4.1 Use strict TypeScript as a design tool

The refactor keeps strict compiler settings and adds additional checks:

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "exactOptionalPropertyTypes": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noUncheckedSideEffectImports": true
}
```

These options force the application to be more explicit about uncertainty.

For example, `noUncheckedIndexedAccess` means an array/object lookup may be missing. That is
closer to JavaScript reality than pretending every lookup succeeds.

`exactOptionalPropertyTypes` distinguishes between a property that is absent and one that is
explicitly present with `undefined`.

## 4.2 Use `interface` and `type` intentionally

This codebase follows a simple convention:

- `interface` for object-shaped contracts that represent entities, props, request payloads,
  responses, and event maps;
- `type` for unions, aliases, and composed types.

Examples:

```ts
export interface AuthUser {
  id: string;
  username: string;
  email?: string;
}
```

and:

```ts
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
```

Do not treat this as a language requirement. TypeScript allows both in many situations. The
value is consistency for the team.

## 4.3 Prefer `unknown` over `any`

`any` means:

> Stop checking this value.

`unknown` means:

> I do not know this value yet; make me prove what it is before using it.

That is why error handlers use:

```ts
catch (error: unknown) {
  setErrorMessage(getErrorMessage(error));
}
```

and `getErrorMessage()` narrows the value using `axios.isAxiosError()` and
`error instanceof Error`.

This is much safer than:

```ts
catch (error: any) {
  console.log(error.response.data.error);
}
```

## 4.4 Do not annotate what TypeScript can infer

The previous code frequently wrote return types such as:

```ts
const HomePage = (): JSX.Element => { ... };
```

or:

```ts
const Footer = (): React.ReactNode => { ... };
```

Those annotations usually add no value. TypeScript can infer the return type from JSX.

The refactored style is simply:

```ts
function HomePage() {
  return <>{/* ... */}</>;
}
```

Explicit types are concentrated at boundaries where they provide real documentation and
safety.

## 4.5 Type props at component boundaries

For example:

```ts
interface ChatPanelProps {
  currentUserId: UserId;
  messages: ChatMessage[];
  onSend: (message: string) => void;
}
```

Once the props are typed, most code inside `ChatPanel` can be inferred automatically.

This is one of the most productive TypeScript habits in React: **type the inputs and let the
implementation flow from them**.

## 4.6 Use unions to model application states

Authentication is not just `true` or `false` during application startup. There is a third
state while the refresh cookie/session is being checked.

The new model is:

```ts
export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';
```

`ProtectedRoute` can now correctly distinguish loading from logged out.

Without that state, a valid returning user can briefly be redirected to `/login` before the
refresh request finishes.

## 4.7 `null` versus optional properties

Use `null` when the application intentionally represents “there is no value”.

Example:

```ts
const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
```

Use optional properties when an object can validly exist without a property.

Example:

```ts
interface ChatUser {
  _id: string;
  username: string;
  email?: string;
  avatar?: string;
}
```

Do not make every field optional simply to silence compiler errors. That weakens your model.

---

## 5. Authentication architecture

The new flow is:

```text
Application starts
      │
      ▼
AuthProvider status = "loading"
      │
      ├── valid access token exists ───────┐
      │                                    │
      └── otherwise call /refresh          │
                                           ▼
                                  decode user identity
                                           │
                                           ▼
                              status = "authenticated"
```

If restoration fails:

```text
clear local access token
user = null
status = "unauthenticated"
```

### Why the Context contains auth state but not Socket.IO

Authentication and chat transport are different concerns.

The old AuthContext created and exposed the socket. That made the authentication provider
responsible for both identity and real-time messaging infrastructure.

The refactor keeps AuthContext focused on:

- current authenticated user;
- auth status;
- login;
- register;
- logout.

Chat creates its socket through `useChatSocket()`.

This reduces coupling. A future notification socket, admin socket, or different transport no
longer needs to change AuthContext.

### Why registration calls login after successful creation

The server's registration endpoint has one job: create the account.

The frontend workflow then deliberately performs the existing login flow using the same
credentials. This avoids maintaining two separate ways to create access/refresh tokens.

```ts
await registerRequest(input);
await login({
  email: input.email,
  password: input.password,
});
```

A different valid design would have the server return tokens from registration, but then the
server must intentionally define registration as both account creation and session creation.
The important point is that the contract is explicit and consistent.

---

## 6. Axios architecture

`shared/api/httpClient.ts` is infrastructure, not business logic.

It is responsible for:

- the API base URL;
- credentials/cookies;
- request timeout;
- attaching the access token;
- refreshing an expired access token;
- retrying one unauthorized request;
- preventing multiple simultaneous refresh requests.

### The refresh lock

Several components can make requests at the same moment. If the access token has expired,
all of them could try to refresh simultaneously.

The refactor uses one shared promise:

```ts
let refreshPromise: Promise<string> | null = null;
```

The first request creates it. Other requests await the same promise. When it finishes,
`finally` resets it.

This pattern is called request coalescing or single-flight behavior.

### Why API calls live outside React components

Instead of:

```ts
useEffect(() => {
  API.get('/users').then(...);
}, []);
```

components call a feature API function:

```ts
const users = await getUsers(signal);
```

The component cares about the use case. The API module cares about HTTP.

This separation makes later testing easier because you can mock `getUsers()` rather than
mocking Axios internals throughout the UI.

---

## 7. Socket.IO TypeScript design

Real-time events are one of the best places to use TypeScript because event names and payload
shapes otherwise become invisible string conventions.

The new code defines both directions.

```ts
export interface ServerToClientEvents {
  active_users: (userIds: UserId[]) => void;
  user_messages: (messages: ChatMessage[]) => void;
  receive_message: (message: ChatMessage) => void;
}
```

```ts
export interface ClientToServerEvents {
  load_messages: (receiverId: UserId) => void;
  send_message: (
    payload: SendMessagePayload,
    acknowledge: (response: SendMessageAck) => void
  ) => void;
}
```

Then the socket itself becomes:

```ts
export type ChatSocket = Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;
```

Now TypeScript can reject mistakes such as:

```ts
socket.emit('load_messages', 123);
```

because a `UserId` is a string.

It can also reject misspelled or unknown event names.

### Typed acknowledgements

Sending a message now has a result type:

```ts
export type SendMessageAck =
  | { ok: true; message: ChatMessage }
  | { ok: false; error: string };
```

This is a discriminated union. Once the code checks:

```ts
if (response.ok) {
```

TypeScript knows `response.message` exists. In the `else` branch it knows `response.error`
exists.

This is one of TypeScript's most useful concepts for application development.

---

## 8. Optimistic messages

When a user presses Send, waiting for MongoDB before rendering the message makes the interface
feel slow.

The client now creates a temporary message with:

```ts
status: 'sending'
```

and a browser-generated:

```ts
clientMessageId: crypto.randomUUID()
```

The message is rendered immediately. The server stores it and acknowledges with the saved
message.

If successful, the temporary message is replaced with the server version and becomes:

```ts
status: 'sent'
```

If the server reports failure, it becomes:

```ts
status: 'failed'
```

This is a small but realistic example of optimistic UI.

A future improvement would add a Retry button for failed messages.

---

## 9. React effect cleanup and StrictMode

`StrictMode` is enabled again in `main.tsx`.

React development mode intentionally performs extra setup/cleanup cycles for effects. This
helps reveal effects that do not clean themselves up correctly.

GSAP effects now return cleanup using `context.revert()` or `tween.kill()`.

Socket listeners are registered with named handlers and removed with the same functions:

```ts
socket.on('receive_message', handleReceiveMessage);

return () => {
  socket.off('receive_message', handleReceiveMessage);
};
```

Do not fix StrictMode problems by disabling StrictMode. Fix the side effect.

---

## 10. Message rendering correctness

The old `ChatPanel` decided whether a message belonged on the right or left using array index:

```ts
index % 2 === 0
```

That assumes messages alternate between users, which is not true in real chat.

The new logic uses domain data:

```ts
const isCurrentUser = message.senderId === currentUserId;
```

This is an important design principle: **render from truth in your data, not from incidental
UI position**.

---

## 11. User loading

The old `UserList` mixed:

- hard-coded numeric users;
- MongoDB string IDs;
- server fetching;
- local active flags;
- error throwing inside an effect.

The new component has three clear inputs/responsibilities:

1. Load users from `getUsers()`.
2. Receive real-time `activeUserIds` from the chat page.
3. Notify the parent when a user is selected.

It also uses `AbortController` so an in-flight request can be cancelled when the component is
unmounted or its dependencies change.

---

## 12. Environment configuration

The API URL is no longer repeated in `api.ts` and `socket.ts`.

The client uses:

```text
VITE_API_URL
```

through `shared/config/env.ts`.

The server uses environment variables for:

- MongoDB URI;
- database name;
- access-token secret;
- refresh-token secret;
- client origin;
- port;
- environment mode.

The uploaded project contained real credentials/hard-coded secrets. They were removed from
the refactored copy. Never commit `.env` files containing credentials.

---

## 13. Server changes, while remaining JavaScript

The server was reorganized into:

```text
server/src/
├── auth/
│   └── tokenService.js
├── config/
│   └── env.js
├── db/
│   ├── indexes.js
│   └── mongo.js
├── middleware/
│   └── authenticateToken.js
├── routes/
│   ├── auth.routes.js
│   ├── index.js
│   └── user.routes.js
├── socket/
│   └── chatSocket.js
├── app.js
└── server.js
```

### Important server corrections

#### Login contract

Old:

```json
{
  "crendential": {
    "email": "...",
    "password": "..."
  }
}
```

New:

```json
{
  "email": "...",
  "password": "..."
}
```

The new contract is smaller, correctly spelled, and easier to type.

#### Registration

Registration now:

- validates required values;
- normalizes email;
- checks duplicate username or email;
- hashes passwords;
- stores creation time.

#### Users endpoint

The old endpoint returned only three hard-coded email addresses and did not explicitly remove
the password field.

The new endpoint projects out `password` and returns users consistently.

#### Socket authentication

The old client sent a `userId` query string and the server trusted it. A browser could claim
to be another user.

The new client sends the access token during the Socket.IO handshake. The server verifies the
token and derives the identity from the verified payload.

#### Sender identity

The client no longer sends `senderId` as authoritative data.

A send payload contains:

```ts
{
  receiverId,
  message,
  clientMessageId
}
```

The server assigns `senderId` from the authenticated socket.

#### Conversation history

The old server queried only:

```js
{ receiverId: selectedUserId }
```

That is not a conversation query and can expose unrelated messages.

The new query loads both directions between the two authenticated participants.

#### Presence

One user can have multiple browser tabs or devices. Presence therefore cannot safely be
modeled as one `userId -> socketId` value.

The server tracks a set of socket IDs for each user. The user goes offline only after the last
connection closes.

### Remaining server production limitation

Refresh-token revocation is still held in process memory. That is acceptable for this
learning project, but not for a horizontally scaled production service. A future version
should store refresh sessions in MongoDB or Redis, preferably storing hashes rather than raw
refresh tokens.

---

## 14. Tooling changes

### TypeScript version

The uploaded package declared TypeScript 7.0.2. TypeScript 7 is a real stable release in 2026,
but the current typescript-eslint v8 compatibility range is below TypeScript 6.1.

For a professional learning setup, compiler and linting compatibility is more valuable than
using the newest compiler immediately. The refactor therefore pins the client to TypeScript
6.x and uses type-aware typescript-eslint rules.

Once typescript-eslint officially supports TypeScript 7, upgrading is a sensible separate
change.

### Why Vite build is not enough

Vite transpiles TypeScript for speed; it does not perform full semantic type checking during
normal transformation.

That is why the scripts include:

```json
"typecheck": "tsc --noEmit",
"build": "npm run typecheck && vite build"
```

A production build should fail when the TypeScript model is invalid.

### ESLint

The old ESLint configuration only matched:

```text
*.js
*.jsx
```

which meant the converted `.ts/.tsx` source was effectively not being linted.

The new setup uses typescript-eslint with type information and adds important checks such as:

- no floating promises;
- no misuse of promises;
- consistent type-only imports;
- React Hooks rules;
- React Fast Refresh export checks.

### Prettier

Prettier is kept separate from ESLint.

Use:

```bash
npm run format
npm run format:check
```

ESLint should primarily answer “is this code correct/safe according to our rules?”
Prettier should answer “how should this code be formatted?”

---

## 15. Development workflow

Use this workflow for each change.

### Step 1 — identify the owning feature

Examples:

- login issue -> `features/auth`;
- message UI -> `features/chat`;
- API transport problem -> `shared/api`;
- application routing -> `app/routes`.

### Step 2 — update the domain/API type first

Suppose messages gain an `editedAt` field.

Start in:

```text
features/chat/types/chat.types.ts
```

Then TypeScript will show you every place that needs to understand the new contract.

This is “types as a change map”.

### Step 3 — update the boundary adapter

If the server response changed, update the relevant `api/` or socket contract.

### Step 4 — update state/hook logic

Keep transport logic out of presentation components where possible.

### Step 5 — update UI components

By this point props should be strongly typed, making the UI change easier.

### Step 6 — run checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

### Step 7 — manually test the real workflow

For chat, test at least:

1. register;
2. login;
3. refresh page while authenticated;
4. open two accounts in separate browsers;
5. presence becomes online;
6. send message A -> B;
7. send two messages in a row from the same user;
8. reload history;
9. logout;
10. try protected route after logout.

---

## 16. Old-to-new file mapping

```text
OLD                                      NEW
---------------------------------------  -------------------------------------------
src/main.jsx                             src/main.tsx
src/App.tsx                              src/app/App.tsx
src/Pages/Home.tsx                       src/features/marketing/pages/HomePage.tsx
src/Pages/Login.tsx                      src/features/auth/pages/LoginPage.tsx
src/Pages/Register.tsx                   src/features/auth/pages/RegisterPage.tsx
src/Pages/Chat.tsx                       src/features/chat/pages/ChatPage.tsx
src/context/authContext.tsx              src/features/auth/context/AuthContext.tsx
src/types/type.ts                        feature-specific *.types.ts files
src/utils/api.ts                         src/shared/api/httpClient.ts
src/utils/jwtParser.ts                   src/shared/lib/jwt.ts
src/utils/socket.ts                      src/features/chat/hooks/useChatSocket.ts
src/components/ChatPanel.tsx             src/features/chat/components/ChatPanel.tsx
src/components/UserList.tsx              src/features/chat/components/UserList.tsx
src/components/UserDetails.tsx           src/features/chat/components/UserDetails.tsx
src/components/ProtectedRoute.tsx        src/shared/components/ProtectedRoute.tsx
src/components/Header.tsx                src/shared/components/Header.tsx
src/components/Footer.tsx                src/shared/components/Footer.tsx
src/App.css                              src/styles/index.css
src/index.scss                           removed
src/index.css / map                      removed
src/utils/Subscription.ts                removed (unrelated learning experiment)
```

`Subscription.ts` was a standalone TypeScript class exercise unrelated to the chat product.
Learning experiments are useful, but production source should not contain unrelated examples.
Put exercises in a separate `learning/` folder or separate repository.

---

## 17. Important TypeScript patterns to study in this project

### Pattern A — discriminated union

Study `SendMessageAck`:

```ts
type SendMessageAck =
  | { ok: true; message: ChatMessage }
  | { ok: false; error: string };
```

Exercise: add a third state for rate limiting.

### Pattern B — nullable domain state

Study:

```ts
ChatUser | null
AuthUser | null
```

Exercise: explain why `{}` would be a weaker model.

### Pattern C — generic library contract

Study:

```ts
apiClient.get<ChatUser[]>('/users')
```

Important: the generic tells TypeScript what you expect; it does not validate untrusted JSON
at runtime. Later, add runtime schema validation if the application becomes production-critical.

### Pattern D — event maps

Study `ServerToClientEvents` and `ClientToServerEvents`.

Exercise: add a typed `typing_started` and `typing_stopped` event without using `any`.

### Pattern E — `unknown` narrowing

Study `getErrorMessage()`.

Exercise: extend it to support a validation response containing field errors.

### Pattern F — function props

Study:

```ts
onSelectUser: (user: ChatUser) => void;
```

Exercise: change selection so a component sends only `UserId` and discuss which API produces
less coupling.

### Pattern G — literal tuples

Study:

```ts
const rooms = ['General', 'Tech', 'Design'] as const;
```

`as const` preserves literal values instead of widening each item to a generic `string`.

---

## 18. Improvements to make next

The refactor creates a clean base, but it is not the end state of a production chat system.
The recommended next stages are below.

### Phase 1 — runtime validation

TypeScript disappears at runtime. The browser cannot prove that an API response really
matches `ChatUser[]`.

Add runtime schemas at external boundaries for:

- login response;
- user list response;
- message history;
- socket payloads.

A schema library can infer TypeScript types from validated runtime schemas, reducing duplicate
contracts.

### Phase 2 — conversation model

Direct `senderId/receiverId` queries are acceptable for the current prototype, but rooms and
groups need a conversation entity.

Recommended model:

```text
conversations
  _id
  type: direct | group
  memberIds[]
  title?
  createdAt
  updatedAt

messages
  _id
  conversationId
  senderId
  body
  createdAt
  editedAt?
```

Then authorization becomes “is this user a member of this conversation?” rather than
constructing participant queries repeatedly.

### Phase 3 — server-side pagination

Do not load unlimited chat history.

Use cursor-based pagination using message ID/time:

```text
GET/Socket request -> latest 30 messages
scroll upward -> request messages before cursor
```

### Phase 4 — query/cache library

As REST data grows, move server-state concerns such as users/profile/conversations out of
hand-written `useEffect` calls and into a dedicated server-state query layer.

Do this when the need appears; do not add a state library merely because professional
projects often contain one.

### Phase 5 — tests

Add three levels:

1. Unit tests for pure utilities such as JWT parsing and conversation predicates.
2. Component tests for login forms, protected routes, and chat rendering.
3. End-to-end tests for registration/login/two-user messaging/logout.

### Phase 6 — server sessions

Replace the in-memory refresh-token set with persistent session records or Redis.

Store a hash of the refresh token, not the raw token, so database leakage does not directly
produce reusable sessions.

### Phase 7 — stronger security controls

Add:

- rate limiting on authentication endpoints;
- security headers;
- explicit input schemas;
- message length limits on both client and server;
- abuse/reporting controls;
- account lock/rate policy;
- production HTTPS and secure cookies.

### Phase 8 — user experience

Add:

- socket connection state;
- reconnect feedback;
- message retry;
- unread counts;
- typing indicators;
- delivery/read receipts;
- empty/loading/error skeletons;
- responsive mobile conversation navigation.

---

## 19. What not to do as the project grows

### Do not create one giant `types.ts`

Types should live near their domain.

### Do not use `any` to get past compiler errors

A compiler error often reveals that the data model is unclear. Model the uncertainty with a
union, generic, optional property, narrowing function, or runtime validation.

### Do not type every variable manually

This creates noise and can accidentally make types wider than inference would have produced.

### Do not put every API request in a component

Components should focus on UI and interaction.

### Do not make all fields optional

That turns useful entities into bags of maybe-values.

### Do not disable StrictMode because effects run twice in development

Make effects idempotent and clean them up correctly.

### Do not treat TypeScript as runtime validation

A typed Axios call is still receiving untrusted JSON.

### Do not upgrade every dependency during an architecture refactor

Separate structural changes from major-version upgrades. It makes regressions easier to
identify and teach.

---

## 20. Suggested learning order using this codebase

### Week/Stage 1 — Type fundamentals inside real code

Study:

- `interface`;
- union types;
- aliases;
- optional properties;
- `null`;
- function types;
- array types;
- `unknown`;
- narrowing.

Use `auth.types.ts` and `chat.types.ts` as examples.

### Stage 2 — React + TypeScript

Study:

- typed props;
- `useState<T>()` only when inference is insufficient;
- typed form events;
- typed refs;
- context values;
- custom hooks;
- nullable state;
- effect cleanup.

### Stage 3 — external boundaries

Study:

- Axios generics;
- error narrowing;
- JWT parsing;
- environment types;
- Socket.IO event maps.

### Stage 4 — advanced TypeScript

Add deliberately:

- discriminated unions;
- generics;
- utility types;
- mapped types;
- indexed access types;
- `keyof`;
- conditional types only when a real problem needs them;
- runtime schema inference.

Do not start with advanced conditional-type tricks. The highest-value TypeScript skill is
modeling application data clearly.

---

## 21. Validation status of this refactor

The server JavaScript files were checked with `node --check` and passed syntax validation.

The refactored frontend was also scanned to confirm:

- no `.js` or `.jsx` source files remain under `client/src`;
- no explicit `any` remains under `client/src`;
- no stale `.js/.jsx/.ts/.tsx` file-extension imports remain;
- the previous literal imported-image mistakes are removed;
- the previous `crendential` spelling is removed;
- the unrelated `Subscription.ts` learning exercise is removed.

A complete local dependency install could not be completed in the analysis environment, so a
full Vite build and type-aware ESLint run could not be executed here. Run `npm install` and
then `npm run check && npm run build` locally before treating the refactor as release-ready.

---

## 22. Final architectural principle

The most important change is not the folder names.

The new dependency direction is:

```text
UI component
   ↓
feature hook / feature workflow
   ↓
feature API or typed socket contract
   ↓
shared infrastructure
   ↓
server contract
```

Types sit at the boundaries between those layers.

When you add a feature, begin by deciding what the data means, what states are valid, and who
owns the behavior. Then write the TypeScript model. The code becomes substantially easier
once the model is correct.
