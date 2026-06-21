from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field


# ── Request ────────────────────────────────────────────────────────────────────

class TaskCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    parameters: Optional[dict] = None  # JSON params for generation


class TaskUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    status: Optional[str] = None


# ── Response ───────────────────────────────────────────────────────────────────

class TaskRead(BaseModel):
    id: int
    name: str
    description: Optional[str]
    status: str
    project_id: int
    user_id: int
    parameters: Optional[str]
    celery_task_id: Optional[str]
    result_model_id: Optional[int]

    # Metrics
    processing_time: Optional[float]
    chamfer_distance: Optional[float]
    f_score: Optional[float]

    created_at: datetime
    updated_at: Optional[datetime]

    model_config = {"from_attributes": True}


class TaskListRead(BaseModel):
    id: int
    name: str
    status: str
    project_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class TaskMetricsRead(BaseModel):
    processing_time: Optional[float]
    chamfer_distance: Optional[float]
    f_score: Optional[float]

    model_config = {"from_attributes": True}
