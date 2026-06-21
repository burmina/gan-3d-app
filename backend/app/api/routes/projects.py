from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectRead, ProjectListRead
from app.services import project_service
from app.core.security import get_current_user_id
from app.utils.file_storage import save_upload

router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("/", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(
    data: ProjectCreate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return project_service.create_project(db, user_id, data)


@router.get("/", response_model=List[ProjectListRead])
def list_projects(
    skip: int = 0,
    limit: int = 50,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return project_service.list_projects(db, user_id, skip=skip, limit=limit)


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(
    project_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.patch("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    data: ProjectUpdate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project_service.update_project(db, project, data)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    project_service.delete_project(db, project)


# ── Image Upload (reference photos for generation) ────────────────────────────

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}


@router.post("/{project_id}/upload-image")
def upload_image(
    project_id: int,
    file: UploadFile = File(...),
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Upload a reference image for 3D generation."""
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Validate file extension
    ext = ""
    if file.filename and "." in file.filename:
        ext = "." + file.filename.rsplit(".", 1)[-1].lower()
    if ext not in IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image format. Accepted: {', '.join(IMAGE_EXTENSIONS)}",
        )

    file_path, file_size = save_upload(file, subfolder="uploads")

    return {
        "file_path": file_path,
        "file_name": file.filename,
        "file_size": file_size,
        "preview_url": f"/api/projects/{project_id}/images/{file_path.rsplit('/', 1)[-1] if '/' in file_path else file_path.rsplit(chr(92), 1)[-1]}",
    }


@router.get("/{project_id}/images/{filename}")
def get_image(
    project_id: int,
    filename: str,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Serve an uploaded reference image."""
    import os
    from app.core.config import settings

    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    file_path = os.path.join(settings.storage_path, "uploads", filename)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Image not found")

    return FileResponse(path=file_path)
