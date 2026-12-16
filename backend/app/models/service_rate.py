from sqlalchemy import Column, Integer, Numeric, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.core.database import Base


class ServiceRate(Base):
    __tablename__ = "service_rates"
    __table_args__ = (UniqueConstraint("clothing_item_id", "service_id", name="uq_item_service"),)

    id = Column(Integer, primary_key=True)
    clothing_item_id = Column(Integer, ForeignKey("clothing_items.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    rate = Column(Numeric(10, 2), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    clothing_item = relationship("ClothingItem", back_populates="rates")
    service = relationship("Service")