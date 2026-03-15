from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
import models, schemas
import math

router = APIRouter(
    prefix="/api/anpr",
    tags=["ANPR"]
)

@router.post("/entry", response_model=schemas.SessionResponse)
def simulate_entry(request: schemas.ANPRSimulationRequest, db: Session = Depends(get_db)):
    # Find active reservation for this slot
    reservation = db.query(models.Reservation).filter(
        models.Reservation.slot_id == request.slot_id,
        models.Reservation.status == "active"
    ).first()

    if not reservation:
        raise HTTPException(status_code=404, detail="No active reservation found for this slot.")

    if reservation.expires_at < datetime.utcnow():
        reservation.status = "expired"
        reservation.slot.status = "available"
        db.commit()
        raise HTTPException(status_code=400, detail="Reservation has expired.")

    # Update state
    reservation.status = "completed"
    reservation.slot.status = "occupied"

    # Create session
    new_session = models.Session(
        reservation_id=reservation.id,
        vehicle_number=request.vehicle_number or reservation.vehicle_number,
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session

@router.post("/exit", response_model=schemas.SessionResponse)
def simulate_exit(request: schemas.ANPRSimulationRequest, db: Session = Depends(get_db)):
    # Find active session
    session = db.query(models.Session).join(models.Reservation).filter(
        models.Reservation.slot_id == request.slot_id,
        models.Session.status == "active" # vehicle_number validation skip for MVP simplicity
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="No active parking session found for this slot.")

    session.exit_time = datetime.utcnow()
    session.status = "completed"
    session.reservation.slot.status = "available"

    # Calculate fee
    duration_hours = (session.exit_time - session.entry_time).total_seconds() / 3600.0
    # Minimum 1 hour charge
    chargeable_hours = max(1, math.ceil(duration_hours))
    rate = session.reservation.slot.zone.price_per_hour

    session.total_amount = chargeable_hours * rate
    db.commit()
    db.refresh(session)
    return session
