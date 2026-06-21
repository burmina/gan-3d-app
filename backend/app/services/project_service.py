from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate


def get_project(db: Session, project_id: int, user_id: int) -> Optional[Project]:
    return db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()


def list_projects(db: Session, user_id: int, skip: int = 0, limit: int = 50) -> List[Project]:
    return (
        db.query(Project)
        .filter(Project.owner_id == user_id)
        .order_by(Project.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_project(db: Session, user_id: int, data: ProjectCreate) -> Project:
    project = Project(
        name=data.name,
        description=data.description,
        owner_id=user_id,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def update_project(db: Session, project: Project, data: ProjectUpdate) -> Project:
    if data.name is not None:
        project.name = data.name
    if data.description is not None:
        project.description = data.description
    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, project: Project) -> None:
    db.delete(project)
    db.commit()
