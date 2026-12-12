"""Request and response schemas for the authentication endpoints."""

import re

from pydantic import BaseModel, Field, field_validator

_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class Credentials(BaseModel):
    """Shared fields for login and registration payloads."""

    email: str = Field(
        ...,
        min_length=3,
        max_length=254,
        description="Account email address.",
    )
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Account password.",
    )

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        """Trim whitespace, lowercase, and reject malformed addresses."""
        email = value.strip().lower()
        if not _EMAIL_PATTERN.match(email):
            raise ValueError("Enter a valid email address.")
        return email


class RegisterRequest(Credentials):
    """Payload for creating a new account."""


class LoginRequest(Credentials):
    """Payload for signing in to an existing account."""


class AuthResponse(BaseModel):
    """Response returned by the registration and login endpoints."""

    message: str = Field(..., description="Human-readable result message.")
    email: str = Field(..., description="Normalized email from the request.")
