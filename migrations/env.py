import os
import sys

from pathlib import Path
from logging.config import fileConfig

from alembic import context
from dotenv import load_dotenv

# Localize the base directory of the project
BASE_DIR = Path(__file__).resolve().parents[1]

# Allow Alembic to find the app module by adding the base directory to sys.path
sys.path.insert(0, str(BASE_DIR))

# Load environment variables from the .env file located in the base directory
load_dotenv(BASE_DIR / ".env")

# Import engine and Base from the app's database module, and models to ensure they are registered
from app.database import Base, engine
from app import models

# Configuração do Alembic
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Metadados dos modelos SQLAlchemy
target_metadata = Base.metadata

def run_migrations_offline():
    """Run migrations without opening a direct connection."""

    context.configure(
        url=os.getenv("DATABASE_URL"),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode. In this scenario we need to create an Engine and associate a connection with the context."""

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()