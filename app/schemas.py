from pydantic import BaseModel, ConfigDict

from typing import Literal

TaskPriority = Literal["low", "medium", "high"]


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    priority: TaskPriority = "medium"

class TaskResponse(BaseModel):
    id: int
    title: str
    description: str | None
    completed: bool
    priority: TaskPriority

    model_config = ConfigDict(from_attributes=True)

class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    completed: bool | None = None