import os

import pytest
from dotenv import load_dotenv
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app import models
from app.main import app
from app.dependencies import get_current_user

load_dotenv()

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")

if not TEST_DATABASE_URL:
    raise ValueError(
        "TEST_DATABASE_URL não foi definida no arquivo .env"
    )

try:
    test_database_name = make_url(TEST_DATABASE_URL).database
except Exception as exc:
    raise ValueError(
        "TEST_DATABASE_URL possui um formato inválido."
    ) from exc

if test_database_name != "task_manager_test":
    raise ValueError(
        "Banco de dados incorreto para testes! "
        "TEST_DATABASE_URL deve apontar para 'task_manager_test'. "
        f"Banco identificado: {test_database_name!r}"
    )

test_engine = create_engine(
    TEST_DATABASE_URL,
    pool_pre_ping=True
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine
)


@pytest.fixture
def db_session():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=test_engine)

@pytest.fixture
def test_user(db_session):
    user = models.User(
        name="Test User",
        email="test@example.com",
        hashed_password="password-hash-for-testing"
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user

@pytest.fixture
def other_user(db_session):
    user = models.User(
        name="Other User",
        email="other@example.com",
        hashed_password="another-password-hash"
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user


@pytest.fixture
def client(db_session, test_user):
    def override_get_db():
        yield db_session

    def override_get_current_user():
        return test_user

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = override_get_current_user

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()

@pytest.fixture
def auth_client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()