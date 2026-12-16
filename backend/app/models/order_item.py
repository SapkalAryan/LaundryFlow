from sqlalchemy import Column, Integer, String, Numeric, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False, index=True)
    clothing_item_id = Column(Integer, ForeignKey("clothing_items.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    item_total = Column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    clothing_item = relationship("ClothingItem")
    services = relationship("OrderItemService", back_populates="order_item", cascade="all, delete-orphan")


class OrderItemService(Base):
    __tablename__ = "order_item_services"

    id = Column(Integer, primary_key=True)
    order_item_id = Column(Integer, ForeignKey("order_items.id"), nullable=False, index=True)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    service_name_snapshot = Column(String, nullable=False)
    unit_rate = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, nullable=False)
    subtotal = Column(Numeric(10, 2), nullable=False)

    order_item = relationship("OrderItem", back_populates="services")