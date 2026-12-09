# CLAUDE.md

## Project overview

This is a RAG-based chatbot. Users upload PDFs and ask questions about them. Answers must be grounded in the uploaded documents and cite the source file and page number.

## Development phases

- **Phase 1 (current): Local models only.** The LLM, embeddings, and vector store all run on this machine. No document content or queries may leave the machine in this phase.
- **Phase 2 (later): Cloud provider.** Switching providers must not require changes to ingestion, retrieval, or prompt logic. Only the provider adapter and configuration should change.

Every design decision should keep Phase 2 easy. Never hard-code a model, endpoint, or provider outside the provider layer.

---

## Non-negotiable rules

### 1. Secrets and `.env` files

- **Never** open, read, print, search, grep, copy, summarize, diff, or edit any `.env` file or variant. This includes `.env`, `.env.local`, `.env.development`, `.env.production`, `.env.test`, and any file matching `.env.*` or `*.env`.
- **Never** create a `.env` file, and never write API keys, tokens, passwords, connection strings, or other secrets into any file, code, test, fixture, log, comment, or chat message.
- **Never** run commands that expose secret values, such as `env`, `printenv`, `set`, `cat .env`, `grep -r` over the repo without excluding `.env*`, or `echo $SOME_KEY`.
- When searching the repo, always exclude env files. Example: `rg --glob '!.env*' <pattern>`.
- Configuration values are read at runtime from **environment variables**, referenced by name only. Code refers to variable names such as `LLM_PROVIDER` or `CLOUD_API_KEY`, never to their values.
- **Do not** write code that loads `.env` files (for example, `python-dotenv`). If that seems necessary, stop and ask first.
- Make sure `.gitignore` contains `.env` and `.env.*`. If it doesn't, add those lines and tell me.
- If a task appears to require reading a secret file or value, stop and ask me.
- If a secret appears in the conversation, in output, or in a file I've shared, do not repeat it. Tell me immediately so I can rotate it.
- The human maintains any real `.env` file. Claude does not manage it.

### 2. Ask before acting when unclear

- If a requirement, behavior, file location, model choice, or dependency is ambiguous, **ask before writing code**.
- Ask in one focused batch of no more than five questions. For each question, give a recommended default so I can reply "go with defaults."
- Always ask before:
  - Adding, removing, or upgrading a dependency
  - Changing the architecture, module boundaries, or the provider interface
  - Changing chunking, retrieval, or prompt strategy in a way that affects answer behavior
  - Changing a data schema or the vector store layout
  - Deleting or moving any file, or anything in `data/`
  - Committing, pushing, rebasing, or changing git history or config
- For small, low-risk details (naming, minor formatting, obvious typos), proceed and state the assumption in one line.
- If new ambiguity appears partway through a task, pause and ask. Don't silently pick an interpretation.

### 3. Local-first in Phase 1

- No code in Phase 1 may call a cloud LLM, embedding API, or any external inference service.
- No telemetry, analytics, or remote logging.
- Model downloads happen only through the explicit setup steps in the README, never automatically at runtime.

### 4. Data safety

- Uploaded PDFs, extracted text caches, and the vector database live under `data/`. This directory is gitignored.
- Never commit PDFs, extracted text, embeddings, or the vector DB. Never add real user documents to tests or fixtures.
- Never log full document text or full user queries at INFO level or above.

---

## Tech stack

### Phase 1 (local), defaults pending confirmation

- **Language:** Python 3.11+
- **LLM runtime:** Ollama, serving a local instruct model. Model name lives in configuration, not in code.
- **Embeddings:** A local sentence-transformers model, such as `BAAI/bge-small-en-v1.5`. Model name lives in configuration.
- **Vector store:** ChromaDB, persistent mode, stored under `data/`.
- **PDF parsing:** pypdf or PyMuPDF. Pick one and document the choice in `docs/decisions.md`.
- **Web UI:** Streamlit (default unless I say otherwise).
- **Testing:** pytest.
- **Lint/format:** ruff.

### Phase 2 (cloud), to be decided

- Cloud LLM and embedding provider (TBD). Implemented as new adapters behind the same interfaces.
- Vector store: keep ChromaDB or move to a managed store (TBD).

---

## Architecture

The project has two parts: a React-style frontend in `frontend/app/` and a Python backend in `server/`. The frontend handles UI only. All RAG logic, LLM calls, and authentication live in the server.

### Frontend (`frontend/app/`)

- `chat/`: chat UI components.
- `login/`: login UI components.
- Root app file: routing and app shell.
- The frontend calls the server's API. It must not call an LLM, embedding model, or vector store directly, and it must not contain chunking, retrieval, or prompt logic.

### Server (`server/`)

- `main.py`: entry point. Defines the API routes and wires the modules together. Contains no RAG logic beyond calling the other modules.
- `auth.py`: authentication logic. Every route that touches documents or chat requires it.
- `chunking.py`: PDF validation, per-page text extraction, and chunking. Preserves page numbers and file metadata.
- `embeddings.py`: embedding generation through the `EmbeddingProvider` interface.
- `LLM.py`: LLM calls through the `LLMProvider` interface, plus prompt assembly from `prompts/` templates.

Provider interfaces (location to be decided during implementation):

```python
class LLMProvider(Protocol):
    def generate(self, prompt: str, *, max_tokens: int, temperature: float) -> str: ...

class EmbeddingProvider(Protocol):
    def embed(self, texts: list[str]) -> list[list[float]]: ...
```

Phase 2 cloud providers are new adapters behind these same interfaces. Changing provider must not require changes to `chunking.py`, `main.py`, or the frontend.

### Layout

Use exactly this layout. Do not create files or folders outside it without asking first.

```
project-root/
├── frontend/
│   └── app/
│       ├── chat/          # Chat UI components
│       ├── login/         # Login UI components
│       └── app.*          # Root app file
└── server/
    ├── main.py            # Server entry point
    ├── LLM.py             # LLM provider calls
    ├── chunking.py        # PDF text chunking
    ├── embeddings.py      # Embedding generation
    └── auth.py            # Authentication logic
```
---

## RAG pipeline conventions

### Ingestion

- Validate before processing: file type, size limit, page count limit, and encryption. Reject encrypted PDFs with a clear message.
- Extract text per page and preserve page numbers. Page numbers are required for citations.
- Detect scanned or image-only pages and report them. Do not run OCR unless I ask for it.
- Chunk with a target of roughly 500 to 800 tokens and 10 to 15 percent overlap. Chunking parameters live in config.
- Each chunk stores metadata: `doc_id`, `filename`, `page`, `chunk_index`, and `sha256` of the source file.
- Ingestion is idempotent. Uploading the same file again must not create duplicate chunks.

### Retrieval

- Default `top_k` is 5. Make it configurable.
- Return similarity scores with each chunk. Support an optional minimum-score threshold.
- Always return the metadata needed for citations.

### Generation

- The prompt contains only the retrieved context and the user's question.
- The model must answer only from the provided context. If the context is insufficient, it must say so plainly. It must not guess.
- Citations use the format `[filename, p. X]`. Only cite chunks that were actually provided. Never invent sources or page numbers.
- Keep prompt text in `prompts/` as template files. Do not hard-code prompts in Python.
- Conversation history is limited to the last N turns, where N is configurable. Adding memory beyond this needs my approval.

---

## Coding standards

- Type hints on all function signatures. Docstrings on public functions and classes.
- Use `pathlib` for paths. No hard-coded absolute paths.
- Use `logging`, not `print`.
- Raise specific exceptions. The UI converts them into user-friendly messages.
- Keep functions small and single-purpose. Keep UI code free of pipeline logic.
- Prefer explicit code over clever abstractions. Don't add a framework layer (LangChain, LlamaIndex, etc.) without asking.
- Every new dependency is pinned in `requirements.txt`, and I must approve it first.

---

## Testing

- Unit tests for chunking, metadata, ingestion idempotency, retrieval ranking, and prompt construction.
- Mock the LLM and embedding providers in unit tests. Tests must not make network calls or load large models.
- Keep a small golden evaluation set in `tests/eval/` with questions, expected source pages, and expected answer facts. Run it before and after any provider change so Phase 1 and Phase 2 can be compared.
- Run `pytest` and `ruff check .` before reporting any task as done.

---

## Commands (update as the project matures)

```bash
pip install -r requirements.txt   # after I approve the dependency list
pytest                            # run tests
ruff check .                      # lint
ruff format .                     # format
streamlit run app/main.py         # run the UI
```

---

## Git and workflow

- Don't commit, push, or change branches unless I ask.
- Use small, focused changes. Commit messages follow Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
- Never force-push. Never rewrite history on shared branches.
- Never edit git configuration.

## How to handle each task

1. Restate the task in one or two sentences.
2. If anything is unclear, ask questions first, following the rules above.
3. For non-trivial work, outline the plan in a few bullets. For architecture-level changes, wait for my approval.
4. Implement the change.
5. Run tests and lint.
6. Report: what changed, which assumptions were made, and any open questions.

---

## Open decisions (to confirm with me before implementation)

- Web UI: Streamlit, or FastAPI with a separate frontend?
- Orchestration: plain Python, or a framework such as LangChain or LlamaIndex?
- Exact local LLM (for example, a Llama, Mistral, or Qwen variant) and embedding model.
- PDF library: pypdf or PyMuPDF.
- Cloud provider and whether the vector store moves to a managed service in Phase 2.
- Expected PDF size, page count, and volume.