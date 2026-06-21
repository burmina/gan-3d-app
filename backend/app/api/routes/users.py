from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.user import UserRead, UserUpdate
from app.services import user_service
from app.core.security import get_current_user_id

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserRead)
def get_current_user(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    user = user_service.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/me", response_model=UserRead)
def update_current_user(
    data: UserUpdate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    user = user_service.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if data.email:
        existing = user_service.get_user_by_email(db, data.email)
        if existing and existing.id != user.id:
            raise HTTPException(status_code=409, detail="Email already in use")
    if data.username:
        existing = user_service.get_user_by_username(db, data.username)
        if existing and existing.id != user.id:
            raise HTTPException(status_code=409, detail="Username already taken")
    return user_service.update_user(db, user, email=data.email, username=data.username)
