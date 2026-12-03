from app import models
from app.security import verify_password


def test_register_user(auth_client, db_session):
    response = auth_client.post(
        "/users",
        json={
            "name": "Eduardo",
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Eduardo"
    assert data["email"] == "eduardo@example.com"
    assert "password" not in data
    assert "hashed_password" not in data

    user = db_session.query(models.User).filter(
        models.User.email == "eduardo@example.com"
    ).first()

    assert user is not None
    assert user.hashed_password != "StrongPassword123!"
    assert verify_password(
        "StrongPassword123!",
        user.hashed_password
    )


def test_register_duplicate_email(auth_client):
    payload = {
        "name": "Eduardo",
        "email": "eduardo@example.com",
        "password": "StrongPassword123!"
    }

    first_response = auth_client.post("/users", json=payload)
    second_response = auth_client.post("/users", json=payload)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_login_success(auth_client):
    auth_client.post(
        "/users",
        json={
            "name": "Eduardo",
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    response = auth_client.post(
        "/login",
        json={
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(auth_client):
    auth_client.post(
        "/users",
        json={
            "name": "Eduardo",
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    response = auth_client.post(
        "/login",
        json={
            "email": "eduardo@example.com",
            "password": "WrongPassword123!"
        }
    )

    assert response.status_code == 401


def test_login_nonexistent_email(auth_client):
    response = auth_client.post(
        "/login",
        json={
            "email": "unknown@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert response.status_code == 401


def test_users_me_with_valid_token(auth_client):
    auth_client.post(
        "/users",
        json={
            "name": "Eduardo",
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    login_response = auth_client.post(
        "/login",
        json={
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        }
    )

    token = login_response.json()["access_token"]

    response = auth_client.get(
        "/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["email"] == "eduardo@example.com"


def test_users_me_without_token(auth_client):
    response = auth_client.get("/users/me")

    assert response.status_code == 401


def test_users_me_with_invalid_token(auth_client):
    response = auth_client.get(
        "/users/me",
        headers={"Authorization": "Bearer invalid.token.value"}
    )

    assert response.status_code == 401
