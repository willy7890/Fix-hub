"""Current-user profile routes. Users can only ever touch their own record;
there is deliberately no public endpoint listing all users."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.auth import ChangePasswordRequest, MessageResponse, UserOut
from app.schemas.user import UserUpdate
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/v1/user", tags=["User"])


@router.get("/me", response_model=UserOut)
def myinfo(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserOut)
def update_myaccount(
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return AuthService.update_profile(db, current_user, data)


@router.put("/password", response_model=MessageResponse)
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    AuthService.change_password(
        db, current_user, data.current_password, data.new_password
    )
    return {"message": "Password changed successfully"}
