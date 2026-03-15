from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
import razorpay
import os

router = APIRouter(
    prefix="/api/payments",
    tags=["Payments"]
)

RAZORPAY_KEY = os.getenv("RAZORPAY_KEY_ID", "rzp_test_dummy_key_mock")
RAZORPAY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "rzp_test_dummy_secret_mock")

try:
    client = razorpay.Client(auth=(RAZORPAY_KEY, RAZORPAY_SECRET))
except:
    client = None

@router.post("/create-order")
def create_order(payment_request: schemas.PaymentCreate, db: Session = Depends(get_db)):
    session = db.query(models.Session).filter(models.Session.id == payment_request.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.total_amount is None:
        raise HTTPException(status_code=400, detail="Fee not calculated yet")

    amount_in_paise = int(session.total_amount * 100)

    # If dummy keys, mock the response so hackathon works without real keys
    if "dummy" in RAZORPAY_KEY:
        order_dict = {"id": "order_mock123", "amount": amount_in_paise, "currency": "INR"}
    else:
        try:
            order_dict = client.order.create({
                "amount": amount_in_paise,
                "currency": "INR",
                "payment_capture": "1"
            })
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    payment = models.Payment(
        session_id=session.id,
        amount=session.total_amount,
        razorpay_order_id=order_dict["id"],
        status="pending"
    )
    db.add(payment)
    db.commit()

    return {"order_id": order_dict["id"], "amount": amount_in_paise, "currency": "INR"}

@router.post("/verify")
def verify_payment(verify_data: schemas.PaymentVerify, db: Session = Depends(get_db)):
    payment = db.query(models.Payment).filter(models.Payment.razorpay_order_id == verify_data.razorpay_order_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")

    if "dummy" in RAZORPAY_KEY:
        payment.status = "completed"
        payment.razorpay_payment_id = verify_data.razorpay_payment_id
        db.commit()
        return {"status": "Payment verified successfully (MOCK)"}

    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': verify_data.razorpay_order_id,
            'razorpay_payment_id': verify_data.razorpay_payment_id,
            'razorpay_signature': verify_data.razorpay_signature
        })
        payment.status = "completed"
        payment.razorpay_payment_id = verify_data.razorpay_payment_id
        db.commit()
        return {"status": "Payment verified successfully"}
    except razorpay.errors.SignatureVerificationError:
        payment.status = "failed"
        db.commit()
        raise HTTPException(status_code=400, detail="Signature verification failed")
