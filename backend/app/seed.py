"""Seed manager + services + clothing items + rates from data.csv."""
import csv
from pathlib import Path

from app.core.database import SessionLocal
from app.core.config import settings
from app.core.security import hash_password
from app.models import Manager, Service, ClothingItem, ServiceRate

CSV_PATH = Path(__file__).resolve().parents[2] / "data.csv"


def seed():
    db = SessionLocal()
    try:
        # Manager
        if not db.query(Manager).filter_by(username=settings.MANAGER_USERNAME).first():
            db.add(
                Manager(
                    username=settings.MANAGER_USERNAME,
                    email=f"{settings.MANAGER_USERNAME}@laundryflow.local",
                    password_hash=hash_password(settings.MANAGER_PASSWORD),
                )
            )
            print(f"created manager '{settings.MANAGER_USERNAME}'")
        else:
            print("manager already exists — skipped")

        # Read CSV
        if not CSV_PATH.exists():
            raise FileNotFoundError(f"data.csv not found at {CSV_PATH}")
        with CSV_PATH.open(encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        print(f"read {len(rows)} rows from {CSV_PATH}")

        # Services
        service_names = sorted({r["service"].strip() for r in rows})
        service_by_name = {}
        for name in service_names:
            svc = db.query(Service).filter_by(name=name).first()
            if not svc:
                svc = Service(name=name)
                db.add(svc)
                db.flush()
            service_by_name[name] = svc
        print(f"services: {service_names}")

        # Clothing items
        item_names = sorted({r["clothing_item"].strip() for r in rows})
        item_by_name = {}
        for name in item_names:
            item = db.query(ClothingItem).filter_by(name=name).first()
            if not item:
                item = ClothingItem(name=name)
                db.add(item)
                db.flush()
            item_by_name[name] = item
        print(f"clothing items: {item_names}")

        # Rates
        added = updated = skipped = 0
        for r in rows:
            rate_raw = r["rate_inr"].strip()
            if not rate_raw or rate_raw.upper() == "NA":
                skipped += 1
                continue
            try:
                rate_val = float(rate_raw)
            except ValueError:
                print(f"  skipping bad rate row: {r}")
                skipped += 1
                continue

            item = item_by_name[r["clothing_item"].strip()]
            svc = service_by_name[r["service"].strip()]
            existing = (
                db.query(ServiceRate)
                .filter_by(clothing_item_id=item.id, service_id=svc.id)
                .first()
            )
            if existing:
                if float(existing.rate) != rate_val:
                    existing.rate = rate_val
                    updated += 1
            else:
                db.add(ServiceRate(clothing_item_id=item.id, service_id=svc.id, rate=rate_val))
                added += 1

        db.commit()
        print(f"rates: added={added}, updated={updated}, skipped={skipped}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()