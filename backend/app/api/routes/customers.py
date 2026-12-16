from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.core.database import get_db
from app.api.deps import get_current_manager
from app.models import Customer, Manager
from app.schemas.customer import CustomerCreate, CustomerUpdate, CustomerOut

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.post("", response_model=CustomerOut)
def create_customer(
    payload: CustomerCreate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    if not payload.name.strip() or not payload.phone.strip():
        raise HTTPException(status_code=400, detail="name and phone are required")
    c = Customer(name=payload.name.strip(), phone=payload.phone.strip(), address=payload.address)
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@router.get("", response_model=list[CustomerOut])
def list_customers(
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    query = db.query(Customer)
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Customer.name.ilike(like), Customer.phone.ilike(like)))
    return query.order_by(Customer.id.desc()).all()


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    c = db.query(Customer).filter(Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    return c


@router.put("/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    c = db.query(Customer).filter(Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    if payload.name is not None:
        c.name = payload.name.strip()
    if payload.phone is not None:
        c.phone = payload.phone.strip()
    if payload.address is not None:
        c.address = payload.address
    db.commit()
    db.refresh(c)
    return c


@router.get("/{customer_id}/orders")
def customer_orders(
    customer_id: int,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    from app.models import Order
    from sqlalchemy.orm import joinedload

    c = db.query(Customer).filter(Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")

    rows = (
        db.query(Order)
        .options(joinedload(Order.customer))
        .filter(Order.customer_id == customer_id)
        .order_by(Order.id.desc())
        .all()
    )
    return [
        {
            "id": o.id,
            "order_number": o.order_number,
            "order_date": o.order_date,
            "expected_delivery_date": o.expected_delivery_date,
            "total_amount": str(o.total_amount),
        }
        for o in rows
    ]