"""Legacy shim over :mod:`app.services.auth_service`.

Pre-Phase-1 routers/services imported ``UserServices`` from here. New code
should use ``AuthService`` directly.
"""

from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest
from app.services.auth_service import AuthService


class UserServices:
    @staticmethod
    def register_user(data: RegisterRequest, db: Session):
        return AuthService.register(db, data)

    @staticmethod
    def login(email: str, password: str, db: Session):
        return AuthService.login(db, LoginRequest(email=email, password=password))

    @staticmethod
    def refresh_token(refreshtoken: str, db: Session):
        return AuthService.refresh(db, refreshtoken)

    @staticmethod
    def logout(current_user: User, db: Session, access_token: str = None,
               refresh_token: str = ""):
        AuthService.logout(db, current_user, refresh_token)
        return {"message": "logout successful"}

    @staticmethod
    def all_user(db: Session):
        # Internal helper only; no unauthenticated route exposes user lists.
        from sqlalchemy import select

        return db.scalars(select(User)).all()

    @staticmethod
    def update(data, db: Session, current_user: User):
        return AuthService.update_profile(db, current_user, data)

    @staticmethod
    def changePassword(old_password: str, new_password: str, db: Session,
                       current_user: User):
        AuthService.change_password(db, current_user, old_password, new_password)
        return {"message": "password is successfully updated"}

    # Original router called a misspelled variant; keep both working.
    changePasswor = changePassword
