"""FastAPI application entry point.

Defines the HTTP API used by the frontend and wires the other server modules
together. Authentication is intentionally stubbed for now: both endpoints
validate their payload and return a normal 200 response, but no accounts or
sessions are persisted yet.
"""

import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from schemas import AuthResponse, LoginRequest, RegisterRequest

logger = logging.getLogger("linear_rag.api")

_DEFAULT_FRONTEND_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"

app = FastAPI(title="Linear-RAG API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.environ.get(
            "FRONTEND_ORIGINS", _DEFAULT_FRONTEND_ORIGINS
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    """Report that the API process is running."""
    return {"status": "ok"}


@app.post("/api/auth/register", response_model=AuthResponse, status_code=200)
def register(payload: RegisterRequest) -> AuthResponse:
    """Accept a registration request.

    Stub: no account is created yet. Replace the body with the auth module
    once account storage exists.
    """
    logger.info("Registration request received.")
    return AuthResponse(message="Registration successful", email=payload.email)


@app.post("/api/auth/login", response_model=AuthResponse, status_code=200)
def login(payload: LoginRequest) -> AuthResponse:
    """Accept a login request.

    Stub: no credentials are verified yet. Replace the body with the auth
    module once account storage exists.
    """
    logger.info("Login request received.")
    return AuthResponse(message="Login successful", email=payload.email)
