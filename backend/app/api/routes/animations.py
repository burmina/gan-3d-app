from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.security import get_current_user_id

router = APIRouter(prefix="/animations", tags=["animations"])


# TODO: implement animation endpoints
# - list animations for a project
# - get animation by id
# - trigger animation generation via Celery
# - download animation result


@router.get("/")
def list_animations(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Stub — animation support coming soon."""
    return {"message": "Animation endpoints not yet implemented", "items": []}
