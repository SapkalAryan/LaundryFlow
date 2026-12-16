from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Order, ServiceRate, Service, ClothingItem


def fetch_rate(db: Session, clothing_item_id: int, service_id: int) -> ServiceRate:
    rate = (
        db.query(ServiceRate)
        .filter(
            ServiceRate.clothing_item_id == clothing_item_id,
            ServiceRate.service_id == service_id,
        )
        .first()
    )
    if not rate:
        raise HTTPException(
            status_code=400,
            detail=f"No rate configured for clothing_item_id={clothing_item_id}, service_id={service_id}",
        )
    return rate


def compute_line_totals(db: Session, items) -> tuple[list[dict], Decimal]:
    resolved: list[dict] = []
    grand = Decimal("0")

    for it in items:
        if it.quantity <= 0:
            raise HTTPException(status_code=400, detail="quantity must be positive")
        if not it.service_ids:
            raise HTTPException(status_code=400, detail="at least one service is required per item")

        ci = db.query(ClothingItem).filter(ClothingItem.id == it.clothing_item_id).first()
        if not ci:
            raise HTTPException(status_code=400, detail=f"Unknown clothing_item_id={it.clothing_item_id}")

        item_total = Decimal("0")
        svc_list = []
        seen = set()
        for sid in it.service_ids:
            if sid in seen:
                continue
            seen.add(sid)
            svc = db.query(Service).filter(Service.id == sid).first()
            if not svc:
                raise HTTPException(status_code=400, detail=f"Unknown service_id={sid}")
            rate = fetch_rate(db, it.clothing_item_id, sid)
            subtotal = Decimal(rate.rate) * it.quantity
            item_total += subtotal
            svc_list.append(
                {
                    "service_id": sid,
                    "service_name_snapshot": svc.name,
                    "unit_rate": Decimal(rate.rate),
                    "quantity": it.quantity,
                    "subtotal": subtotal,
                }
            )

        resolved.append(
            {
                "clothing_item_id": it.clothing_item_id,
                "clothing_item_name": ci.name,
                "quantity": it.quantity,
                "item_total": item_total,
                "services": svc_list,
            }
        )
        grand += item_total

    return resolved, grand


def next_order_number(db: Session, order_date) -> str:
    year = order_date.year
    prefix = f"LF-{year}-"
    last = (
        db.query(Order.order_number)
        .filter(Order.order_number.like(f"{prefix}%"))
        .order_by(Order.order_number.desc())
        .first()
    )
    if last:
        try:
            seq = int(last[0].split("-")[-1]) + 1
        except (ValueError, IndexError):
            seq = 1
    else:
        seq = 1
    return f"{prefix}{seq:05d}"