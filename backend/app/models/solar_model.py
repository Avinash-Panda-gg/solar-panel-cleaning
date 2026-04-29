from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


# --- Schema for incoming RPi data (POST) ---
class SolarDataInput(BaseModel):
    voltage: float = 0.0
    current: float = 0.0
    power: float = 0.0
    energyToday: float = 0.0
    avgPower: float = 0.0
    avgVoltage: float = 0.0
    efficiency: float = 0.0
    temperature: float = 0.0
    aqi: int = 0
    moisture: float = 0.0
    climate: str = "Unknown"
    dust_detected: int = 0          # 0 = Clean, 1 = Dusty (from RPi camera)
    forceCleaningStatus: bool = False


# --- Schema for full document stored in MongoDB ---
class SolarDataDocument(SolarDataInput):
    next_cleaning_datetime: Optional[datetime] = None
    severity: Optional[str] = None  # "Low", "Medium", "High"
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None


# --- Schema for API response ---
class SolarDataResponse(BaseModel):
    message: str
    data: Any