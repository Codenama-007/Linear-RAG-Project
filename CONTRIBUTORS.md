# Contributors

## Team

| Contributor | Role |
| --- | --- |
| Project owner | Requirements, specifications, review, and approval |
| OpenCode agent | Implementation of the frontend pages, chat UI, and server auth stubs |

> Add or adjust names here as the team grows.

## Completed tasks

### Server (`server/`)

- [x] Created `main.py` as the FastAPI entry point.
- [x] Added CORS middleware for the local frontend (`FRONTEND_ORIGINS`, defaults to `http://localhost:3000` and `http://127.0.0.1:3000`).
- [x] Added `GET /health`.
- [x] Added `POST /api/auth/register`, returning `200` with `{ message, email }`.
- [x] Added `POST /api/auth/login`, returning `200` with `{ message, email }`.
- [x] Created `schemas.py` with `RegisterRequest`, `LoginRequest`, and `AuthResponse`.
- [x] Added email normalization and validation plus password length rules to the schemas.
- [x] Verified the server with `compileall`, an import check, and live requests against uvicorn.

### Frontend (`frontend/app/`)

- [x] Replaced the default home page with the registration page (`/`): email, password, confirm password, client-side match check, and API error display.
- [x] Created the login page (`/login`) wired to the login endpoint.
- [x] Added navigation between login and registration.
- [x] Created the chat screen (`/chat`) with a sidebar and a chat section.
- [x] Built the sidebar: brand, New chat, recent conversations, document list, PDF upload with type/size checks, and guest footer with a sign-in link.
- [x] Built the chat section: header with connection status, message area, and composer.
- [x] Built the message list with an empty state and suggested questions.
- [x] Built message bubbles with user/assistant styling and `[filename, p. X]` citation chips.
- [x] Built the chat input with an auto-growing textarea, PDF attach control, and Enter/Shift+Enter behavior.
- [x] Added shared chat types (`Message`, `Citation`, `Conversation`, `DocumentMeta`).
- [x] Added a mobile drawer for the sidebar.
- [x] Verified with `tsc --noEmit`, `pnpm lint`, and `pnpm build`.

### Repository

- [x] Added `.env` and `.env.*` to `.gitignore` (secrets are never committed or read).
- [x] Added `/data/` to `.gitignore` for future uploads, extracted text, and the vector store.

## Verification summary

| Check | Result |
| --- | --- |
| `python -m compileall` (server) | Passed |
| `GET /health` | `200` |
| `POST /api/auth/register` | `200`, email normalized |
| `POST /api/auth/login` | `200`, email normalized |
| `tsc --noEmit` (frontend) | Passed |
| `pnpm lint` (frontend) | Passed |
| `pnpm build` (frontend) | Passed (`/`, `/login`, `/chat`) |

## Open tasks

- [ ] Replace the auth stubs with real account storage, password hashing, and sessions.
- [ ] Protect document and chat routes with authentication.
- [ ] Implement PDF ingestion, chunking, embeddings, and retrieval on the server.
- [ ] Wire the chat UI to the real chat endpoint (streaming answers and citations).
- [ ] Persist uploads and documents under `data/`.
- [ ] Add unit tests for schemas and auth behavior, and add evaluation fixtures.
- [ ] Install and run `ruff` in the server environment.

## How to run locally

```powershell
# Terminal 1: API
cd server
.\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

```powershell
# Terminal 2: frontend
cd frontend
pnpm dev
```

Then open `http://localhost:3000` to register, `/login` to sign in, and `/chat` for the chat UI.

---

Last updated: 2026-12-12
