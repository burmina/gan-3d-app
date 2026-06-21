import json
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.models.project import Project
from app.schemas.task import TaskCreate, TaskUpdate


def get_task(db: Session, task_id: int, user_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()


def list_tasks(db: Session, user_id: int, project_id: Optional[int] = None, skip: int = 0, limit: int = 50) -> List[Task]:
    query = db.query(Task).filter(Task.user_id == user_id)
    if project_id is not None:
        query = query.filter(Task.project_id == project_id)
    return query.order_by(Task.created_at.desc()).offset(skip).limit(limit).all()


def create_task(db: Session, user_id: int, project_id: int, data: TaskCreate) -> Task:
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()
    if not project:
        raise ValueError("Project not found or access denied")

    task = Task(
        name=data.name,
        description=data.description,
        project_id=project_id,
        user_id=user_id,
        parameters=json.dumps(data.parameters) if data.parameters else None,
        status=TaskStatus.PENDING,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task_status(db: Session, task: Task, status: TaskStatus, **kwargs) -> Task:
    task.status = status
    for key, value in kwargs.items():
        if hasattr(task, key):
            setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def set_celery_task_id(db: Session, task: Task, celery_task_id: str) -> Task:
    task.celery_task_id = celery_task_id
    task.status = TaskStatus.PROCESSING
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()
