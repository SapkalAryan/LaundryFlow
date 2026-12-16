from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from app.models import Manager
from app.schemas.auth import Token, ManagerOut
from app.api.deps import get_current_manager

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    manager = db.query(Manager).filter_by(username=form.username).first()
    if not manager or not verify_password(form.password, manager.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad credentials")
    token = create_access_token(manager.username)
    return Token(access_token=token)


@router.get("/me", response_model=ManagerOut)
def me(manager: Manager = Depends(get_current_manager)):
    return manager