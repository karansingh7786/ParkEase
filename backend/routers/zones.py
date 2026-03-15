from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from typing import List

router = APIRouter(
    prefix="/api/zones",
    tags=["Zones"]
)

@router.get("/", response_model=List[schemas.ZoneResponse])
def get_zones(db: Session = Depends(get_db)):
    zones = db.query(models.Zone).all()
    for zone in zones:
        available_slots = sum(1 for slot in zone.slots if slot.status == "available")
        zone.available_count = available_slots
    return zones

@router.post("/seed", status_code=status.HTTP_201_CREATED)
def seed_zones(db: Session = Depends(get_db)):
    # Check if zones already exist
    existing = db.query(models.Zone).first()
    if existing:
        return {"message": "Database already seeded with zones"}
    
    mumbai_zones = [
        {"name": "Bandra Kurla Complex (BKC) Parking", "latitude": 19.0658, "longitude": 72.8643, "total_slots": 5, "price_per_hour": 50.0},
        {"name": "Colaba Causeway Parking", "latitude": 18.9174, "longitude": 72.8273, "total_slots": 3, "price_per_hour": 80.0},
        {"name": "Lower Parel Phoenix Mall", "latitude": 18.9944, "longitude": 72.8248, "total_slots": 4, "price_per_hour": 60.0},
    ]

    for z_data in mumbai_zones:
        zone = models.Zone(
            name=z_data["name"],
            latitude=z_data["latitude"],
            longitude=z_data["longitude"],
            total_slots=z_data["total_slots"],
            price_per_hour=z_data["price_per_hour"]
        )
        db.add(zone)
        db.commit()
        db.refresh(zone)

        # Create slots for this zone
        for i in range(zone.total_slots):
            slot = models.Slot(
                zone_id=zone.id,
                slot_number=f"{zone.name[:3].upper()}-S{i+1}",
                status="available"
            )
            db.add(slot)
        db.commit()

    return {"message": "Successfully seeded demo zones and slots"}
