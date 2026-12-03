def test_create_task(client):
    response = client.post(
        "/tasks",
        json={
            "title": "Learn automated testing",
            "description": "My first test with Pytest",
            "category": "Studies",
            "priority": "high",
            "completed": False,
            "due_date": "2026-12-10"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Learn automated testing"
    assert data["description"] == "My first test with Pytest"
    assert data["category"] == "Studies"
    assert data["priority"] == "high"
    assert data["completed"] is False
    assert data["due_date"] == "2026-12-10"
    assert "id" in data

def test_get_tasks(client):
    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == []

def test_get_task_by_id(client):
    create_response = client.post(
        "/tasks",
        json={
            "title": "Task for GET test",
            "description": "Testing GET by ID",
            "category": "Studies",
            "priority": "medium"
        }
    )

    task_id = create_response.json()["id"]

    response = client.get(f"/tasks/{task_id}")

    assert response.status_code == 200
    assert response.json()["id"] == task_id
    assert response.json()["title"] == "Task for GET test"

def test_update_task(client):
    # Create a task
    create_response = client.post(
        "/tasks",
        json={
            "title": "Original task",
            "description": "Original description",
            "category": "Studies",
            "priority": "low",
            "completed": False
        }
    )

    task_id = create_response.json()["id"]

    # Update the task
    update_response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Updated task",
            "category": "Work",
            "priority": "high"
        }
    )

    assert update_response.status_code == 200

    data = update_response.json()

    assert data["id"] == task_id
    assert data["title"] == "Updated task"
    assert data["category"] == "Work"
    assert data["priority"] == "high"
    assert data["description"] == "Original description"
    assert data["completed"] is False

def test_delete_task(client):
    # Create a task
    create_response = client.post(
        "/tasks",
        json={
            "title": "Task to delete",
            "description": "Testing DELETE",
            "category": "Studies",
            "priority": "medium"
        }
    )

    task_id = create_response.json()["id"]

    # Delete the task
    delete_response = client.delete(f"/tasks/{task_id}")

    assert delete_response.status_code == 200

    # Verify that the task no longer exists
    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 404
