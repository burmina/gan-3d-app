from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.model3d import Model3DRead, Model3DListRead
from app.services import model_service
from app.core.security import get_current_user_id
from app.utils.file_storage import save_upload

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/projects/{project_id}", response_model=List[Model3DListRead])
def list_models(
    project_id: int,
    skip: int = 0,
    limit: int = 50,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    from app.services import project_service
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return model_service.list_models(db, project_id, skip=skip, limit=limit)


@router.get("/{model_id}", response_model=Model3DRead)
def get_model(
    model_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    model = model_service.get_model_for_user(db, model_id, user_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return model


@router.post("/projects/{project_id}/upload", response_model=Model3DRead, status_code=status.HTTP_201_CREATED)
def upload_model(
    project_id: int,
    file: UploadFile = File(...),
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    from app.services import project_service
    project = project_service.get_project(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    file_path, file_size = save_upload(file, subfolder="models")
    file_format = file.filename.rsplit(".", 1)[-1].lower() if file.filename and "." in file.filename else "glb"

    model = model_service.create_model(
        db,
        project_id=project_id,
        name=file.filename or "uploaded_model",
        file_path=file_path,
        file_format=file_format,
        file_size=file_size,
    )
    return model


@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_model(
    model_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    model = model_service.get_model_for_user(db, model_id, user_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    model_service.delete_model(db, model)
