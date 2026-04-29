from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import solar, predict
from app.db.mongodb import connect_db, disconnect_db
from app.services.prediction_service import load_model

app = FastAPI(
    title="Solar Panel Cleaning API",
    description="IoT Solar Panel Monitoring & Cleaning Prediction System",
    version="1.0.0"
)

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DB + Model Lifecycle ---
@app.on_event("startup")
async def startup():
    await connect_db()
    load_model()         # Load ML model once at startup

@app.on_event("shutdown")
async def shutdown():
    await disconnect_db()

# --- Routes ---
app.include_router(solar.router, prefix="/api")
app.include_router(predict.router, prefix="/api")

# --- Health Check ---
@app.get("/")
async def root():
    return {"message": "Solar Panel Cleaning API is running."}
# cd C:\Users\user\Desktop\solar_panel_cleaning_manual\backend
# python -m uvicorn app.main:app --port 8001