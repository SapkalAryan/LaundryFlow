from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ManagerOut(BaseModel):
    id: int
    username: str
    email: str | None = None

    class Config:
        from_attributes = True