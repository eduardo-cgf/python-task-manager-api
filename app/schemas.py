from pydantic import BaseModel, ConfigDict
from datetime import date, datetime
from typing import Literal

TaskPriority = Literal["low", "medium", "high"]


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    category: str | None = None
    priority: TaskPriority = "medium"
    due_date: date | None = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: str | None
    category: str | None
    completed: bool
    priority: TaskPriority

    created_at: datetime
    due_date: date | None
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    completed: bool | None = None
    priority: TaskPriority | None = None
    due_date: date | None = None
    category: str | None = None

class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(from_attributes=True)

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str