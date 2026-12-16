from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.api.deps import get_current_manager
from app.models import Customer, Order, Manager

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

UPCOMING_WINDOW_DAYS = 1


def _order_summary_dict(o: Order) -> dict:
    return {
        "id": o.id,
        "order_number": o.order_number,
        "customer_name": o.customer.name,
        "customer_phone": o.customer.phone,
        "order_date": o.order_date,
        "expected_delivery_date": o.expected_delivery_date,
        "total_amount": o.total_amount,
        "collected_at": o.collected_at,
    }


@router.get("/summary")
def summary(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    today = date.today()
    tomorrow = today + timedelta(days=1)

    total_customers = db.query(Customer).count()
    total_orders = db.query(Order).count()
    orders_today = db.query(Order).filter(Order.order_date == today).count()

    pending = db.query(Order).filter(Order.collected_at.is_(None))
    expected_today = pending.filter(Order.expected_delivery_date == today).count()
    upcoming_tomorrow = pending.filter(Order.expected_delivery_date == tomorrow).count()
    overdue = pending.filter(Order.expected_delivery_date < today).count()

    return {
        "total_customers": total_customers,
        "total_orders": total_orders,
        "orders_today": orders_today,
        "expected_today": expected_today,
        "upcoming": upcoming_tomorrow,
        "overdue": overdue,
    }


@router.get("/expected-today")
def expected_today_deliveries(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    today = date.today()
    rows = (
        db.query(Order)
        .options(joinedload(Order.customer))
        .filter(
            Order.collected_at.is_(None),
            Order.expected_delivery_date == today,
        )
        .order_by(Order.id.asc())
        .all()
    )
    return [_order_summary_dict(o) for o in rows]


@router.get("/upcoming-deliveries")
def upcoming_deliveries(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    tomorrow = date.today() + timedelta(days=1)
    rows = (
        db.query(Order)
        .options(joinedload(Order.customer))
        .filter(
            Order.collected_at.is_(None),
            Order.expected_delivery_date == tomorrow,
        )
        .order_by(Order.id.asc())
        .all()
    )
    return [_order_summary_dict(o) for o in rows]


@router.get("/overdue-deliveries")
def overdue_deliveries(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    today = date.today()
    rows = (
        db.query(Order)
        .options(joinedload(Order.customer))
        .filter(
            Order.collected_at.is_(None),
            Order.expected_delivery_date < today,
        )
        .order_by(Order.expected_delivery_date.asc())
        .all()
    )
    return [_order_summary_dict(o) for o in rows]


@router.get("/recent-orders")
def recent_orders(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    rows = (
        db.query(Order)
        .options(joinedload(Order.customer))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .limit(10)
        .all()
    )
    return [_order_summary_dict(o) for o in rows]