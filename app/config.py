import os

from dotenv import load_dotenv

load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL não foi definida no arquivo .env")


# JWT configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

try:
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(
        os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "30")
    )
except ValueError as exc:
    raise ValueError(
        "JWT_ACCESS_TOKEN_EXPIRE_MINUTES deve ser um número inteiro."
    ) from exc

if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY não foi definida no arquivo .env")

if JWT_ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise ValueError(
        "JWT_ACCESS_TOKEN_EXPIRE_MINUTES deve ser maior que zero."
    )

# CORS configuration
cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173"
)

CORS_ORIGINS = [
    origin.strip()
    for origin in cors_origins.split(",")
    if origin.strip()
]

if not CORS_ORIGINS:
    raise ValueError("CORS_ORIGINS deve conter pelo menos uma origem.")