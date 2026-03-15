from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import List, Optional

class UserCreate(BaseModel):
    name: str
    phone: str
    password: str

class UserLogin(BaseModel):
    phone: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    phone: str
    role: str
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class SlotBase(BaseModel):
    id: int
    slot_number: str
    status: str
    model_config = ConfigDict(from_attributes=True)

class ZoneResponse(BaseModel):
    id: int
    name: str
    latitude: float
    longitude: float
    total_slots: int
    price_per_hour: float
    slots: List[SlotBase] = []
    available_count: Optional[int] = 0
    model_config = ConfigDict(from_attributes=True)

class ReservationCreate(BaseModel):
    slot_id: int
    vehicle_number: Optional[str] = None

class ReservationResponse(BaseModel):
    id: int
    user_id: int
    slot_id: int
    status: str
    vehicle_number: Optional[str]
    created_at: datetime
    expires_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ANPRSimulationRequest(BaseModel):
    vehicle_number: str
    slot_id: int

class SessionResponse(BaseModel):
    id: int
    reservation_id: int
    vehicle_number: str
    entry_time: datetime
    exit_time: Optional[datetime] = None
    status: str
    total_amount: Optional[float] = None
    model_config = ConfigDict(from_attributes=True)

class PaymentCreate(BaseModel):
    session_id: int

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    session_id: int
