from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models, schemas
import os

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ParkEase API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For hackathon MVP
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to ParkEase Backend MVP"}

from routers import auth, zones, reservations, anpr, payments

app.include_router(auth.router)
app.include_router(zones.router)
app.include_router(reservations.router)
app.include_router(anpr.router)
app.include_router(payments.router)
