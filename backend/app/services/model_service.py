from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.model3d import Model3D


def get_model(db: Session, model_id: int) -> Optional[Model3D]:
    return db.query(Model3D).filter(Model3D.id == model_id).first()


def get_model_for_user(db: Session, model_id: int, user_id: int) -> Optional[Model3D]:
    """Get model only if it belongs to user's project."""
    from app.models.project import Project
    return (
        db.query(Model3D)
        .join(Project, Model3D.project_id == Project.id)
        .filter(Model3D.id == model_id, Project.owner_id == user_id)
        .first()
    )


def list_models(db: Session, project_id: int, skip: int = 0, limit: int = 50) -> List[Model3D]:
    return (
        db.query(Model3D)
        .filter(Model3D.project_id == project_id)
        .order_by(Model3D.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_model(
    db: Session,
    project_id: int,
    name: str,
    file_path: str,
    task_id: Optional[int] = None,
    preview_path: Optional[str] = None,
    texture_path: Optional[str] = None,
    file_format: str = "glb",
    file_size: Optional[int] = None,
    processing_time: Optional[float] = None,
    chamfer_distance: Optional[float] = None,
    f_score: Optional[float] = None,
) -> Model3D:
    model = Model3D(
        project_id=project_id,
        task_id=task_id,
        name=name,
        file_path=file_path,
        preview_path=preview_path,
        texture_path=texture_path,
        file_format=file_format,
        file_size=file_size,
        processing_time=processing_time,
        chamfer_distance=chamfer_distance,
        f_score=f_score,
    )
    db.add(model)
    db.commit()
    db.refresh(model)
    return model


def delete_model(db: Session, model: Model3D) -> None:
    db.delete(model)
    db.commit()
