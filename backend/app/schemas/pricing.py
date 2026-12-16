from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel


class ClothingItemCreate(BaseModel):
    name: str
    description: str | None = None


class ClothingItemUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    is_active: bool | None = None


class ClothingItemOut(BaseModel):
    id: int
    name: str
    description: str | None = None
    is_active: bool

    class Config:
        from_attributes = True


class ServiceCreate(BaseModel):
    name: str
    description: str | None = None


class ServiceUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    is_active: bool | None = None


class ServiceOut(BaseModel):
    id: int
    name: str
    description: str | None = None
    is_active: bool

    class Config:
        from_attributes = True


class ServiceRateOut(BaseModel):
    id: int
    clothing_item_id: int
    service_id: int
    rate: Decimal
    updated_at: datetime

    class Config:
        from_attributes = True


class ServiceRateUpdate(BaseModel):
    rate: Decimal