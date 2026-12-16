from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_manager
from app.models import ClothingItem, Service, ServiceRate, Manager
from app.schemas.pricing import (
    ClothingItemCreate, ClothingItemUpdate, ClothingItemOut,
    ServiceCreate, ServiceUpdate, ServiceOut,
    ServiceRateOut, ServiceRateUpdate,
)

router = APIRouter(prefix="/api", tags=["pricing"])


# ----- Clothing items -----

@router.post("/clothing-items", response_model=ClothingItemOut)
def create_item(
    payload: ClothingItemCreate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    if not payload.name.strip():
        raise HTTPException(status_code=400, detail="name is required")
    existing = db.query(ClothingItem).filter(ClothingItem.name == payload.name.strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Clothing item already exists")
    item = ClothingItem(name=payload.name.strip(), description=payload.description)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/clothing-items", response_model=list[ClothingItemOut])
def list_items(
    include_inactive: bool = False,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    q = db.query(ClothingItem)
    if not include_inactive:
        q = q.filter(ClothingItem.is_active == True)  # noqa: E712
    return q.order_by(ClothingItem.name.asc()).all()


@router.put("/clothing-items/{item_id}", response_model=ClothingItemOut)
def update_item(
    item_id: int,
    payload: ClothingItemUpdate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    item = db.query(ClothingItem).filter(ClothingItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Clothing item not found")
    if payload.name is not None:
        item.name = payload.name.strip()
    if payload.description is not None:
        item.description = payload.description
    if payload.is_active is not None:
        item.is_active = payload.is_active
    db.commit()
    db.refresh(item)
    return item


# ----- Services -----

@router.post("/services", response_model=ServiceOut)
def create_service(
    payload: ServiceCreate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    if not payload.name.strip():
        raise HTTPException(status_code=400, detail="name is required")
    existing = db.query(Service).filter(Service.name == payload.name.strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Service already exists")
    svc = Service(name=payload.name.strip(), description=payload.description)
    db.add(svc)
    db.commit()
    db.refresh(svc)
    return svc


@router.get("/services", response_model=list[ServiceOut])
def list_services(
    include_inactive: bool = False,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    q = db.query(Service)
    if not include_inactive:
        q = q.filter(Service.is_active == True)  # noqa: E712
    return q.order_by(Service.name.asc()).all()


@router.put("/services/{service_id}", response_model=ServiceOut)
def update_service(
    service_id: int,
    payload: ServiceUpdate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    svc = db.query(Service).filter(Service.id == service_id).first()
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found")
    if payload.name is not None:
        svc.name = payload.name.strip()
    if payload.description is not None:
        svc.description = payload.description
    if payload.is_active is not None:
        svc.is_active = payload.is_active
    db.commit()
    db.refresh(svc)
    return svc


# ----- Service rates -----

@router.get("/service-rates", response_model=list[ServiceRateOut])
def list_rates(
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    return db.query(ServiceRate).all()


@router.put("/service-rates/{rate_id}", response_model=ServiceRateOut)
def update_rate(
    rate_id: int,
    payload: ServiceRateUpdate,
    db: Session = Depends(get_db),
    _: Manager = Depends(get_current_manager),
):
    r = db.query(ServiceRate).filter(ServiceRate.id == rate_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Service rate not found")
    r.rate = payload.rate
    db.commit()
    db.refresh(r)
    return r