from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.model3d import ExportRequest, ExportResponse
from app.services import model_service, export_service
from app.core.security import get_current_user_id

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/{model_id}", response_model=ExportResponse)
def export_model_info(
    model_id: int,
    format: str = "glb",
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    model = model_service.get_model_for_user(db, model_id, user_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    file_path = export_service.get_export_path(model, format)
    file_size = export_service.get_file_size(file_path)
    return ExportResponse(
        download_url=f"/api/export/{model_id}/download?format={format}",
        file_format=format,
        file_size=file_size,
    )


@router.get("/{model_id}/download")
def download_model(
    model_id: int,
    format: str = "glb",
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    model = model_service.get_model_for_user(db, model_id, user_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    file_path = export_service.get_export_path(model, format)
    return FileResponse(
        path=file_path,
        filename=f"{model.name}.{format}",
        media_type="application/octet-stream",
    )
