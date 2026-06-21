from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ── Response ───────────────────────────────────────────────────────────────────

class Model3DRead(BaseModel):
    id: int
    project_id: int
    task_id: Optional[int]
    name: str
    file_path: str
    preview_path: Optional[str]
    texture_path: Optional[str]
    file_format: str
    file_size: Optional[int]

    processing_time: Optional[float]
    chamfer_distance: Optional[float]
    f_score: Optional[float]

    created_at: datetime

    model_config = {"from_attributes": True}


class Model3DListRead(BaseModel):
    id: int
    project_id: int
    name: str
    file_format: str
    file_size: Optional[int]
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Export ─────────────────────────────────────────────────────────────────────

class ExportRequest(BaseModel):
    format: str = Field(default="glb", pattern="^(glb|obj|stl|fbx)$")


class ExportResponse(BaseModel):
    download_url: str
    file_format: str
    file_size: Optional[int]
