from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel


class OrderItemServiceIn(BaseModel):
    service_id: int


class OrderItemIn(BaseModel):
    clothing_item_id: int
    quantity: int
    service_ids: list[int]


class OrderCreate(BaseModel):
    customer_id: int
    order_date: date
    expected_delivery_date: date
    items: list[OrderItemIn]


class OrderUpdate(BaseModel):
    expected_delivery_date: date | None = None
    items: list[OrderItemIn] | None = None


# ----- Output schemas -----

class OrderItemServiceOut(BaseModel):
    id: int
    service_id: int
    service_name_snapshot: str
    unit_rate: Decimal
    quantity: int
    subtotal: Decimal

    class Config:
        from_attributes = True


class OrderItemOut(BaseModel):
    id: int
    clothing_item_id: int
    clothing_item_name: str
    quantity: int
    item_total: Decimal
    services: list[OrderItemServiceOut]

    class Config:
        from_attributes = True


class OrderListOut(BaseModel):
    id: int
    order_number: str
    customer_id: int
    customer_name: str
    customer_phone: str
    order_date: date
    expected_delivery_date: date
    total_amount: Decimal
    collected_at: datetime | None = None

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_id: int
    customer_name: str
    customer_phone: str
    customer_address: str | None = None
    order_date: date
    expected_delivery_date: date
    total_amount: Decimal
    collected_at: datetime | None = None
    created_at: datetime
    items: list[OrderItemOut]

    class Config:
        from_attributes = True