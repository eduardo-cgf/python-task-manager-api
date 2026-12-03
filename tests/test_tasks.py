from app import models

# ---- Normal test cases for CRUD operations ---- #

# Test creating a task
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

# Test getting all tasks
def test_get_tasks(client):
    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == []

# Test getting a task by ID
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

# Test updating a task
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

# Test deleting a task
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

# ---- Tests for edge cases and error handling ---- #

# Test GET for a non-existent task
def test_get_nonexistent_task(client):
    response = client.get("/tasks/99999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"

# Test PUT for a non-existent task
def test_update_nonexistent_task(client):
    response = client.put(
        "/tasks/99999",
        json={
            "title": "Updated title"
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"

# Test DELETE for a non-existent task
def test_delete_nonexistent_task(client):
    response = client.delete("/tasks/99999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"

# Test creating a task without a title
def test_create_task_without_title(client):
    response = client.post(
        "/tasks",
        json={
            "description": "Task without title",
            "category": "Studies",
            "priority": "high"
        }
    )

    assert response.status_code == 422

# Test updating a task with a null title
def test_update_task_with_null_title(client):
    create_response = client.post(
        "/tasks",
        json={
            "title": "Original title"
        }
    )

    task_id = create_response.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": None
        }
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Title cannot be null"

# Test updating a task without providing any fields
def test_update_task_without_fields(client):
    create_response = client.post(
        "/tasks",
        json={
            "title": "Task without updates"
        }
    )

    task_id = create_response.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "No fields provided for update"

# ---- Tests for other users' tasks ---- #

# Test that a user cannot view another user's task
def test_user_cannot_view_another_users_task(
    client, db_session, other_user
):
    task = models.Task(
        title="Private task",
        description="This task belongs to another user",
        user_id=other_user.id
    )

    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)

    response = client.get(f"/tasks/{task.id}")

    assert response.status_code == 404

# Test that a user cannot update another user's task
def test_user_cannot_update_another_users_task(
    client, db_session, other_user
):
    task = models.Task(
        title="Original title",
        user_id=other_user.id
    )

    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)

    response = client.put(
        f"/tasks/{task.id}",
        json={"title": "Modified title"}
    )

    assert response.status_code == 404

    db_session.refresh(task)
    assert task.title == "Original title"

# Test that a user cannot delete another user's task
def test_user_cannot_delete_another_users_task(
    client, db_session, other_user
):
    task = models.Task(
        title="Task to protect",
        user_id=other_user.id
    )

    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)

    response = client.delete(f"/tasks/{task.id}")

    assert response.status_code == 404

    existing_task = db_session.query(models.Task).filter(
        models.Task.id == task.id
    ).first()

    assert existing_task is not None

# Test that a user cannot list another user's tasks
def test_user_cannot_list_another_users_tasks(
    client, db_session, other_user
):
    task = models.Task(
        title="Another user's task",
        user_id=other_user.id
    )

    db_session.add(task)
    db_session.commit()

    response = client.get("/tasks")

    assert response.status_code == 200

    tasks = response.json()

    assert len(tasks) == 0