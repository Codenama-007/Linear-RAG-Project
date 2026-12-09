# Project Structure

```
project-root/
├── frontend/
│   └── app/
│       ├── chat/          # Chat UI components
│       ├── login/         # Login UI components
│       └── app.*          # Root app file (already exists)
│
└── server/
    ├── main.py            # Server entry point
    ├── LLM.py             # LLM provider calls
    ├── chunking.py        # PDF text chunking
    ├── embeddings.py      # Embedding generation
    └── auth.py            # Authentication logic
```

## Notes

- Folders and files are placeholders. Contents and internal structure will be decided as we build.
- No `.env` file or secrets are part of this structure. Environment variables are referenced by name only (see CLAUDE.md).