from datetime import datetime, timedelta, timezone

import jwt
from sqlalchemy.orm import sessionmaker

from app import models
from app.config import JWT_SECRET_KEY, JWT_ALGORITHM

def test_authenticated_user_can_complete_task_lifecycle(auth_client):
    # 1. Register a new user
    register_response = auth_client.post(
        "/users",
        json={
            "name": "Integration Test User",
            "email": "integration@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert register_response.status_code == 201

    # 2. Login with the registered user
    login_response = auth_client.post(
        "/login",
        json={
            "email": "integration@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    headers = {
        "Authorization": f"Bearer {token}"
    }

    # 3. Create a task using the JWT
    create_response = auth_client.post(
        "/tasks",
        headers=headers,
        json={
            "title": "Integration test task",
            "description": "Testing the complete authenticated workflow",
            "category": "Testing",
            "priority": "high",
            "due_date": "2026-12-20"
        }
    )

    assert create_response.status_code == 201

    task = create_response.json()
    task_id = task["id"]

    assert task["title"] == "Integration test task"
    assert task["priority"] == "high"

    # 4. Retrieve the created task
    get_response = auth_client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert get_response.status_code == 200
    assert get_response.json()["id"] == task_id

    # 5. Update the task
    update_response = auth_client.put(
        f"/tasks/{task_id}",
        headers=headers,
        json={
            "title": "Updated integration task",
            "completed": True
        }
    )

    assert update_response.status_code == 200

    updated_task = update_response.json()

    assert updated_task["title"] == "Updated integration task"
    assert updated_task["completed"] is True
    assert updated_task["completed_at"] is not None

    # 6. Verify the task appears in the user's task list
    list_response = auth_client.get(
        "/tasks",
        headers=headers
    )

    assert list_response.status_code == 200
    assert any(
        task["id"] == task_id
        for task in list_response.json()
    )

    # 7. Delete the task
    delete_response = auth_client.delete(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert delete_response.status_code == 200

    # 8. Verify the task no longer exists
    final_response = auth_client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert final_response.status_code == 404

def test_task_endpoints_reject_unauthenticated_requests(auth_client):
    # Attempt to list tasks without a token
    list_response = auth_client.get("/tasks")

    assert list_response.status_code == 401

    # Attempt to create a task without a token
    create_response = auth_client.post(
        "/tasks",
        json={
            "title": "Unauthorized task",
            "description": "This task should not be created"
        }
    )

    assert create_response.status_code == 401

    # Attempt to retrieve a task without a token
    get_response = auth_client.get("/tasks/1")

    assert get_response.status_code == 401

    # Attempt to update a task without a token
    update_response = auth_client.put(
        "/tasks/1",
        json={"title": "Unauthorized update"}
    )

    assert update_response.status_code == 401

    # Attempt to delete a task without a token
    delete_response = auth_client.delete("/tasks/1")

    assert delete_response.status_code == 401

def test_task_endpoints_reject_invalid_and_expired_tokens(auth_client):
    # Create an invalid token
    invalid_token = "invalid.token.value"

    # Create an expired JWT
    expired_token = jwt.encode(
        {
            "sub": "1",
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1)
        },
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    tokens = [invalid_token, expired_token]

    for token in tokens:
        response = auth_client.get(
            "/tasks",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 401

def test_authenticated_users_cannot_access_each_others_tasks(auth_client):
    # Helper to register and authenticate a user
    def register_and_login(name, email):
        password = "StrongPassword123!"

        register_response = auth_client.post(
            "/users",
            json={
                "name": name,
                "email": email,
                "password": password
            }
        )

        assert register_response.status_code == 201

        login_response = auth_client.post(
            "/login",
            json={
                "email": email,
                "password": password
            }
        )

        assert login_response.status_code == 200

        token = login_response.json()["access_token"]

        return {
            "Authorization": f"Bearer {token}"
        }

    # Register and authenticate both users
    user_1_headers = register_and_login(
        "User One",
        "user1@example.com"
    )

    user_2_headers = register_and_login(
        "User Two",
        "user2@example.com"
    )

    # User 1 creates a private task
    user_1_task_response = auth_client.post(
        "/tasks",
        headers=user_1_headers,
        json={
            "title": "User 1 private task",
            "description": "This task belongs to User 1"
        }
    )

    assert user_1_task_response.status_code == 201

    user_1_task_id = user_1_task_response.json()["id"]

    # User 2 creates their own task
    user_2_task_response = auth_client.post(
        "/tasks",
        headers=user_2_headers,
        json={
            "title": "User 2 private task",
            "description": "This task belongs to User 2"
        }
    )

    assert user_2_task_response.status_code == 201

    user_2_task_id = user_2_task_response.json()["id"]

    # User 2 must only see their own task
    list_response = auth_client.get(
        "/tasks",
        headers=user_2_headers
    )

    assert list_response.status_code == 200

    visible_task_ids = [
        task["id"] for task in list_response.json()
    ]

    assert user_2_task_id in visible_task_ids
    assert user_1_task_id not in visible_task_ids

    # User 2 cannot retrieve User 1's task
    get_response = auth_client.get(
        f"/tasks/{user_1_task_id}",
        headers=user_2_headers
    )

    assert get_response.status_code == 404

    # User 2 cannot update User 1's task
    update_response = auth_client.put(
        f"/tasks/{user_1_task_id}",
        headers=user_2_headers,
        json={"title": "Unauthorized modification"}
    )

    assert update_response.status_code == 404

    # User 2 cannot delete User 1's task
    delete_response = auth_client.delete(
        f"/tasks/{user_1_task_id}",
        headers=user_2_headers
    )

    assert delete_response.status_code == 404

    # User 1 must still be able to access their original task
    owner_response = auth_client.get(
        f"/tasks/{user_1_task_id}",
        headers=user_1_headers
    )

    assert owner_response.status_code == 200
    assert owner_response.json()["title"] == "User 1 private task"

def test_created_task_persists_in_database(auth_client, db_session):
    # Register a user
    auth_client.post(
        "/users",
        json={
            "name": "Persistence Test User",
            "email": "persistence@example.com",
            "password": "StrongPassword123!"
        }
    )

    # Authenticate the user
    login_response = auth_client.post(
        "/login",
        json={
            "email": "persistence@example.com",
            "password": "StrongPassword123!"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    headers = {
        "Authorization": f"Bearer {token}"
    }

    # Create a task
    create_response = auth_client.post(
        "/tasks",
        headers=headers,
        json={
            "title": "Persistent task",
            "description": "Testing database persistence",
            "category": "Testing",
            "priority": "high"
        }
    )

    assert create_response.status_code == 201

    task_id = create_response.json()["id"]

    # Open an independent database session
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=db_session.get_bind()
    )

    with TestingSessionLocal() as independent_session:
        persisted_task = independent_session.query(
            models.Task
        ).filter(
            models.Task.id == task_id
        ).first()

        assert persisted_task is not None
        assert persisted_task.title == "Persistent task"
        assert persisted_task.description == "Testing database persistence"
        assert persisted_task.priority == "high"