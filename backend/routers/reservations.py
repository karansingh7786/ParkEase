from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from database import get_db
import models, schemas
from routers.auth import SECRET_KEY, ALGORITHM
from jose import JWTError, jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter(
    prefix="/api/reservations",
    tags=["Reservations"]
)

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@router.post("/", response_model=schemas.ReservationResponse)
def create_reservation(reservation: schemas.ReservationCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check for active reservations for this user
    existing_reservation = db.query(models.Reservation).filter(
        models.Reservation.user_id == current_user.id,
        models.Reservation.status == "active"
    ).first()
    
    if existing_reservation:
        # Check if expired
        if existing_reservation.expires_at < datetime.utcnow():
            existing_reservation.status = "expired"
            existing_reservation.slot.status = "available"
            db.commit()
        else:
            raise HTTPException(status_code=400, detail="You already have an active reservation.")

    slot = db.query(models.Slot).filter(models.Slot.id == reservation.slot_id).first()
    if not slot or slot.status != "available":
        raise HTTPException(status_code=400, detail="Slot is not available.")

    expires_at = datetime.utcnow() + timedelta(minutes=15)
    
    new_res = models.Reservation(
        user_id=current_user.id,
        slot_id=slot.id,
        vehicle_number=reservation.vehicle_number,
        expires_at=expires_at
    )
    
    slot.status = "reserved"
    db.add(new_res)
    db.commit()
    db.refresh(new_res)
    return new_res

@router.get("/", response_model=list[schemas.ReservationResponse])
def get_reservations(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    reservations = db.query(models.Reservation).filter(models.Reservation.user_id == current_user.id).all()
    # Expire old ones manually for the MVP since we aren't using Celery/Redis background loop yet
    for r in reservations:
        if r.status == "active" and r.expires_at < datetime.utcnow():
            r.status = "expired"
            r.slot.status = "available"
            db.commit()
    return reservations
