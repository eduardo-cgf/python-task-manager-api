from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints, Field
from datetime import date, datetime
from typing import Literal, Annotated

TaskPriority = Literal["low", "medium", "high"]

TaskTitle = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=200
    )
]

TaskDescription = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        max_length=2000
    )
]

TaskCategory = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        max_length=100
    )
]

UserName = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=100
    )
]


class TaskCreate(BaseModel):
    title: TaskTitle
    description: TaskDescription | None = None
    category: TaskCategory | None = None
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
    title: TaskTitle | None = None
    description: TaskDescription | None = None
    completed: bool | None = None
    priority: TaskPriority | None = None
    due_date: date | None = None
    category: TaskCategory | None = None

class UserCreate(BaseModel):
    name: UserName
    email: EmailStr
    password: Annotated[
        str,
        Field(min_length=8, max_length=128)
    ]

class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(from_attributes=True)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str