# ParkEase - Hackathon MVP 🚗💨

ParkEase is a smart parking finder and reservation system built for the high-density urban environments like Mumbai. This MVP demonstrates the core feature set of discovering parking slots, reserving them, simulating ANPR (Automatic Number Plate Recognition) entry/exit, and processing automated billing via Razorpay.

## Tech Stack
*   **Frontend**: React (Vite) + TailwindCSS + React Router
*   **Backend**: Python FastAPI + SQLAlchemy + SQLite (for Hackathon portability)
*   **Maps**: Google Maps JS API (react-google-maps/api)
*   **Payments**: Razorpay Simulator

## Project Architecture
```
/ParkEase
├── /backend
│   ├── main.py        (FastAPI App Entry)
│   ├── database.py    (SQLAlchemy connection)
│   ├── models.py      (DB ORM schema)
│   ├── schemas.py     (Pydantic payload models)
│   └── /routers       (Auth, Zones, Reservations, ANPR, Payments)
└── /frontend
    ├── index.html     (Vite Entry)
    ├── /src
    │   ├── App.jsx    (React Router setup)
    │   ├── /context   (AuthContext / JWT simulation)
    │   ├── /pages     (Dashboard, Booking, ANPR Simulation, Payment)
    │   └── /services  (Axios API bindings)
```

## Running the Application Locally

### 1. Backend (FastAPI)
Open a terminal and run the following:
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
pip install -r requirements.txt # (or run manually pip install fastapi uvicorn sqlalchemy psycopg2-binary passlib bcrypt python-jose[cryptography] razorpay redis pydantic-settings)
uvicorn main:app --reload
```
*API Docs available at http://localhost:8000/docs*

### 2. Frontend (Vite)
Open a new terminal and run:
```bash
cd frontend
npm install
npm run dev
```
*App available at http://localhost:5173*

## End-to-End User Flow (MVP Demonstration)
1. **Login/Register**: Create an account or login.
2. **Seed Data**: If there are no zones visible, click the "seed" link on the dashboard to populate Mumbai demo zones.
3. **Map / List View**: Select an available zone.
4. **Reserve a Slot**: Enter your Vehicle Number and click an available slot (Green).
5. **ANPR Simulation**: 
    1. Navigate to the "Active Session" view.
    2. Click **Simulate Camera: Vehicle Entered**. The state changes from 'Reserved' to 'Parked'.
    3. Click **Simulate Camera: Vehicle Exited**.
6. **Payment**: You will be redirected to the payment screen. Click "Pay with Mock Razorpay" to complete the flow.
