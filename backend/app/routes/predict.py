from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.prediction_service import predict_cleaning

router = APIRouter()


# --- Request schema ---
class PredictInput(BaseModel):
    efficiency: float
    temperature: float
    aqi: int
    moisture: float
    dust_detected: int  # 0 = Clean, 1 = Dusty


# --- POST /api/predict ---
# Standalone prediction endpoint (can be called directly for testing)
@router.post("/predict")
async def predict(payload: PredictInput):
    try:
        result = predict_cleaning(
            efficiency=payload.efficiency,
            temperature=payload.temperature,
            aqi=payload.aqi,
            moisture=payload.moisture,
            dust_detected=payload.dust_detected
        )

        return {
            "message": "Prediction successful.",
            "next_cleaning_days": result["next_cleaning_days"],
            "next_cleaning_datetime": result["next_cleaning_datetime"],
            "severity": result["severity"],
            "mock": result["mock"]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
