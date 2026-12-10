
import pytest


@pytest.mark.parametrize(
    "title",
    [
        "",
        "   ",
        "a" * 201,
    ]
)
def test_create_task_rejects_invalid_title(client, title):
    response = client.post(
        "/tasks",
        json={"title": title}
    )

    assert response.status_code == 422


def test_create_task_rejects_long_description(client):
    response = client.post(
        "/tasks",
        json={
            "title": "Valid task",
            "description": "a" * 2001
        }
    )

    assert response.status_code == 422


def test_create_task_rejects_long_category(client):
    response = client.post(
        "/tasks",
        json={
            "title": "Valid task",
            "category": "a" * 101
        }
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "payload",
    [
        {
            "name": "Eduardo",
            "email": "invalid-email",
            "password": "StrongPassword123!"
        },
        {
            "name": "Eduardo",
            "email": "eduardo@example.com",
            "password": "short"
        },
        {
            "name": "   ",
            "email": "eduardo@example.com",
            "password": "StrongPassword123!"
        },
    ]
)
def test_register_rejects_invalid_data(auth_client, payload):
    response = auth_client.post(
        "/users",
        json=payload
    )

    assert response.status_code == 422


def test_get_tasks_rejects_invalid_priority(client):
    response = client.get("/tasks?priority=urgent")

    assert response.status_code == 422


@pytest.mark.parametrize(
    "params",
    [
        {"limit": 0},
        {"limit": 101},
        {"skip": -1},
    ]
)
def test_get_tasks_rejects_invalid_pagination(client, params):
    response = client.get("/tasks", params=params)

    assert response.status_code == 422


def test_get_tasks_rejects_long_search(client):
    response = client.get(
        "/tasks",
        params={"search": "a" * 101}
    )

    assert response.status_code == 422