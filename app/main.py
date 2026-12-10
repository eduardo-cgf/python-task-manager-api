from datetime import date, datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_
from sqlalchemy.orm import Session

from . import models, schemas
from .config import CORS_ORIGINS
from .database import get_db
from .dependencies import get_current_user
from .security import (
    create_access_token,
    hash_password,
    verify_password,
)

app = FastAPI(
    title="Task Manager API",
    description="An API for managing tasks, allowing users to create, read, update, and delete tasks, created with the purpose of learning FastAPI and SQLAlchemy.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/users/me", response_model=schemas.UserResponse)
def read_users_me(
    current_user: models.User = Depends(get_current_user)
):
    return current_user

@app.get("/")
def home():
    return {
        "message": "Welcome to the Task Manager API!"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/tasks", response_model=list[schemas.TaskResponse])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
    search: str | None = Query(
        default=None,
        max_length=100
    ),
    priority: schemas.TaskPriority | None = Query(default=None),
    completed: bool | None = None,
    due_date_from: date | None = None,
    due_date_to: date | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100)
):
    
    query = db.query(models.Task).filter(
        models.Task.user_id == current_user.id
    )

    # Search filter for title and description
    if search:
        search_term = f"%{search}%"

        query = query.filter(
            or_(
                models.Task.title.ilike(search_term),
                models.Task.description.ilike(search_term),
            )
        )

    # Filter by priority
    if priority is not None:
        query = query.filter(
            models.Task.priority == priority
        )

    # Filter by completion status
    if completed is not None:
        query = query.filter(
            models.Task.completed == completed
        )

    # Filter by minimum due date
    if due_date_from is not None:
        query = query.filter(
            models.Task.due_date >= due_date_from
        )

    # Filter by maximum due date
    if due_date_to is not None:
        query = query.filter(
            models.Task.due_date <= due_date_to
        )

    # Verifies if the date range is valid
    if (
        due_date_from is not None
        and due_date_to is not None
        and due_date_from > due_date_to
    ):
        raise HTTPException(
            status_code=400,
            detail="The start date cannot be after the end date."
        )

    # Ordering, pagination, and fetching the tasks
    tasks = (
        query
        .order_by(models.Task.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return tasks

@app.get("/tasks/{task_id}", response_model=schemas.TaskResponse)
def get_task(task_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):

    task = db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


@app.post("/users", response_model=schemas.UserResponse, status_code=201)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    # Check if the email is already registered
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = hash_password(user.password)

    # Create the user
    new_user = models.User(
        name=user.name,
        email=user.email,
        hashed_password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@app.post("/login")
def login(
    user_data: schemas.UserLogin,
    db: Session = Depends(get_db)
):
    # Search for the user by email
    user = db.query(models.User).filter(
        models.User.email == user_data.email
    ).first()

    # Check if the user exists
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify the password
    password_is_valid = verify_password(
        user_data.password,
        user.hashed_password
    )

    if not password_is_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate JWT
    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.post("/tasks", response_model=schemas.TaskResponse, status_code=201)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):

    new_task = models.Task(
        title=task.title,
        description=task.description,
        category=task.category,
        priority=task.priority,
        due_date=task.due_date,
        user_id=current_user.id,
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task

@app.put("/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(
    task_id: int,
    task_data: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    task = db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    update_data = task_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    # Validate that required fields are not set to None
    if "title" in update_data and update_data["title"] is None:
        raise HTTPException(
            status_code=422,
            detail="Title cannot be null"
        )

    if "completed" in update_data and update_data["completed"] is None:
        raise HTTPException(
            status_code=422,
            detail="Completed cannot be null"
        )

    if "priority" in update_data and update_data["priority"] is None:
        raise HTTPException(
            status_code=422,
            detail="Priority cannot be null"
        )

    # Apply updates
    for field, value in update_data.items():
        setattr(task, field, value)

    # Update completion timestamp
    if task.completed:
        if task.completed_at is None:
            task.completed_at = datetime.now(timezone.utc)
    else:
        task.completed_at = None

    db.commit()
    db.refresh(task)

    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):

    task = db.query(models.Task).filter(
        models.Task.id == task_id,
        models.Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    db.delete(task)
    db.commit()

    return {
        "message": "Task deleted successfully",
        "task_id": task_id
    }
