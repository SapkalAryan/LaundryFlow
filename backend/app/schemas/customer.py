from datetime import datetime
from pydantic import BaseModel


class CustomerCreate(BaseModel):
    name: str
    phone: str
    address: str | None = None


class CustomerUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    address: str | None = None


class CustomerOut(BaseModel):
    id: int
    name: str
    phone: str
    address: str | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True