from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    phone = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="user") # 'user' or 'admin'

    reservations = relationship("Reservation", back_populates="user")

class Zone(Base):
    __tablename__ = "zones"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    total_slots = Column(Integer)
    price_per_hour = Column(Float)

    slots = relationship("Slot", back_populates="zone")

class Slot(Base):
    __tablename__ = "slots"

    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"))
    slot_number = Column(String)
    status = Column(String, default="available") # 'available', 'reserved', 'occupied'

    zone = relationship("Zone", back_populates="slots")
    reservations = relationship("Reservation", back_populates="slot")

class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    slot_id = Column(Integer, ForeignKey("slots.id"))
    status = Column(String, default="active") # 'active', 'expired', 'completed'
    vehicle_number = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime) # Usually created_at + 15 mins

    user = relationship("User", back_populates="reservations")
    slot = relationship("Slot", back_populates="reservations")
    session = relationship("Session", back_populates="reservation", uselist=False)

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    reservation_id = Column(Integer, ForeignKey("reservations.id"))
    vehicle_number = Column(String)
    entry_time = Column(DateTime, default=datetime.utcnow)
    exit_time = Column(DateTime, nullable=True)
    status = Column(String, default="active") # 'active', 'completed'
    total_amount = Column(Float, nullable=True)

    reservation = relationship("Reservation", back_populates="session")
    payment = relationship("Payment", back_populates="session", uselist=False)

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"))
    amount = Column(Float)
    razorpay_order_id = Column(String, nullable=True)
    razorpay_payment_id = Column(String, nullable=True)
    status = Column(String, default="pending") # 'pending', 'completed', 'failed'

    session = relationship("Session", back_populates="payment")
