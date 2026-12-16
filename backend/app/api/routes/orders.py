from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_

from app.core.database import get_db
from app.api.deps import get_current_manager
from app.models import Order, OrderItem, OrderItemService, Customer, Manager
from app.schemas.order import OrderCreate, OrderUpdate, OrderOut, OrderListOut
from app.services.pricing import compute_line_totals, next_order_number

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _serialize_order(o: Order) -> dict:
    return {
        "id": o.id,
        "order_number": o.order_number,
        "customer_id": o.customer_id,
        "customer_name": o.customer.name,
        "customer_phone": o.customer.phone,
        "customer_address": o.customer.address,
        "order_date": o.order_date,
        "expected_delivery_date": o.expected_delivery_date,
        "total_amount": o.total_amount,
        "created_at": o.created_at,
        "items": [
            {
                "id": it.id,
                "clothing_item_id": it.clothing_item_id,
                "clothing_item_name": it.clothing_item.name if it.clothing_item else "",
                "quantity": it.quantity,
                "item_total": it.item_total,
                "services": [
                    {
                        "id": s.id,
                        "service_id": s.service_id,
                        "service_name_snapshot": s.service_name_snapshot,
                        "unit_rate": s.unit_rate,
                        "quantity": s.quantity,
                        "subtotal": s.subtotal,
                    }
                    for s in it.services
                ],
            }
            for it in o.items
        ],
    }


@router.post("", response_model=OrderOut)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    customer = db.query(Customer).filter(Customer.id == payload.customer_id).first()
    if not customer:
        raise HTTPException(status_code=400, detail="Customer not found")
    if not payload.items:
        raise HTTPException(status_code=400, detail="At least one item is required")

    resolved, grand = compute_line_totals(db, payload.items)

    order = Order(
        order_number=next_order_number(db, payload.order_date),
        customer_id=customer.id,
        order_date=payload.order_date,
        expected_delivery_date=payload.expected_delivery_date,
        total_amount=grand,
    )
    db.add(order)
    db.flush()

    for r in resolved:
        oi = OrderItem(
            order_id=order.id,
            clothing_item_id=r["clothing_item_id"],
            quantity=r["quantity"],
            item_total=r["item_total"],
        )
        db.add(oi)
        db.flush()
        for s in r["services"]:
            db.add(
                OrderItemService(
                    order_item_id=oi.id,
                    service_id=s["service_id"],
                    service_name_snapshot=s["service_name_snapshot"],
                    unit_rate=s["unit_rate"],
                    quantity=s["quantity"],
                    subtotal=s["subtotal"],
                )
            )

    db.commit()
    db.refresh(order)
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.services),
            joinedload(Order.items).joinedload(OrderItem.clothing_item),
        )
        .filter(Order.id == order.id)
        .first()
    )
    return _serialize_order(order)


@router.get("", response_model=list[OrderListOut])
def list_orders(
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    query = (
        db.query(Order)
        .join(Customer, Order.customer_id == Customer.id)
        .options(joinedload(Order.customer))
    )
    if q:
        like = f"%{q}%"
        query = query.filter(
            or_(
                Order.order_number.ilike(like),
                Customer.name.ilike(like),
                Customer.phone.ilike(like),
            )
        )
    rows = query.order_by(Order.id.desc()).all()
    return [
        {
            "id": o.id,
            "order_number": o.order_number,
            "customer_id": o.customer_id,
            "customer_name": o.customer.name,
            "customer_phone": o.customer.phone,
            "order_date": o.order_date,
            "expected_delivery_date": o.expected_delivery_date,
            "total_amount": o.total_amount,
        }
        for o in rows
    ]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    o = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.services),
            joinedload(Order.items).joinedload(OrderItem.clothing_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return _serialize_order(o)


@router.put("/{order_id}", response_model=OrderOut)
def update_order(
    order_id: int,
    payload: OrderUpdate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    o = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.services),
            joinedload(Order.items).joinedload(OrderItem.clothing_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")

    if payload.expected_delivery_date is not None:
        o.expected_delivery_date = payload.expected_delivery_date

    if payload.items is not None:
        if not payload.items:
            raise HTTPException(status_code=400, detail="At least one item is required")
        resolved, grand = compute_line_totals(db, payload.items)
        # remove old items (cascade removes services)
        for old in list(o.items):
            db.delete(old)
        db.flush()
        for r in resolved:
            oi = OrderItem(
                order_id=o.id,
                clothing_item_id=r["clothing_item_id"],
                quantity=r["quantity"],
                item_total=r["item_total"],
            )
            db.add(oi)
            db.flush()
            for s in r["services"]:
                db.add(
                    OrderItemService(
                        order_item_id=oi.id,
                        service_id=s["service_id"],
                        service_name_snapshot=s["service_name_snapshot"],
                        unit_rate=s["unit_rate"],
                        quantity=s["quantity"],
                        subtotal=s["subtotal"],
                    )
                )
        o.total_amount = grand

    db.commit()
    o = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.services),
            joinedload(Order.items).joinedload(OrderItem.clothing_item),
        )
        .filter(Order.id == o.id)
        .first()
    )
    return _serialize_order(o)