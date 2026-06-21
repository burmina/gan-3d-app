from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.security import get_current_user_id

router = APIRouter(prefix="/textures", tags=["textures"])


# TODO: implement texture endpoints
# - list textures for a project / model
# - upload texture
# - trigger texture generation via Celery
# - download texture


@router.get("/")
def list_textures(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Stub — texture support coming soon."""
    return {"message": "Texture endpoints not yet implemented", "items": []}
