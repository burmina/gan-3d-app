from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.task import TaskCreate, TaskRead, TaskListRead, TaskMetricsRead
from app.services import task_service
from app.core.security import get_current_user_id

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _run_generation_sync(task_id: int, project_id: int, task_name: str, parameters: str | None):
    """
    Run generation in the background (no Celery needed).
    Called via FastAPI BackgroundTasks.
    """
    from app.db.session import SessionLocal
    from app.models.task import Task, TaskStatus
    from app.services import model_service, task_service
    from app.workers.generate import run_generation

    db = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return

        task_service.update_task_status(db, task, TaskStatus.PROCESSING)

        result = run_generation(task.id, task.project_id, task.name, task.parameters)

        model = model_service.create_model(
            db,
            project_id=task.project_id,
            name=f"Generated: {task.name}",
            file_path=result["file_path"],
            task_id=task.id,
            file_format=result["file_format"],
            file_size=result["file_size"],
            processing_time=result["processing_time"],
            chamfer_distance=result["chamfer_distance"],
            f_score=result["f_score"],
        )

        task_service.update_task_status(
            db, task, TaskStatus.COMPLETED,
            result_model_id=model.id,
            processing_time=result["processing_time"],
            chamfer_distance=result["chamfer_distance"],
            f_score=result["f_score"],
        )
    except Exception:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task_service.update_task_status(db, task, TaskStatus.FAILED)
    finally:
        db.close()


@router.post("/projects/{project_id}", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    data: TaskCreate,
    background_tasks: BackgroundTasks,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    try:
        task = task_service.create_task(db, user_id, project_id, data)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    # Try Celery first, fall back to synchronous background task
    celery_started = False
    try:
        from app.workers.generate import generate_model
        if generate_model is not None:
            result = generate_model.delay(task.id)
            task_service.set_celery_task_id(db, task, result.id)
            celery_started = True
    except Exception:
        pass

    if not celery_started:
        # No Celery — run generation in background via FastAPI
        background_tasks.add_task(
            _run_generation_sync,
            task.id,
            task.project_id,
            task.name,
            task.parameters,
        )

    return task


@router.get("/", response_model=List[TaskListRead])
def list_tasks(
    project_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 50,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    return task_service.list_tasks(db, user_id, project_id=project_id, skip=skip, limit=limit)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id, user_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.get("/{task_id}/metrics", response_model=TaskMetricsRead)
def get_task_metrics(
    task_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id, user_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id, user_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task_service.delete_task(db, task)
