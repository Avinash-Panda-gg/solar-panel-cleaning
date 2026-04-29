import joblib
import pandas as pd
from datetime import datetime, timedelta, timezone
import os

# --- Load model once at startup ---
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "solar_cleaning_model.pkl")

model = None

def load_model():
    global model
    try:
        model = joblib.load(MODEL_PATH)
        print("✅ ML Model loaded successfully.")
    except Exception as e:
        print(f"⚠️  ML Model not found or failed to load: {e}")
        print("⚠️  Running in MOCK mode — predictions will use default values.")
        model = None


def get_season(month: int) -> int:
    """Derive season from month number."""
    if month in [12, 1, 2]:
        return 0  # Winter
    elif month in [3, 4, 5]:
        return 1  # Spring
    elif month in [6, 7, 8]:
        return 2  # Summer
    else:
        return 3  # Autumn


def get_severity(next_cleaning_days: float) -> str:
    """Derive severity from predicted days."""
    if next_cleaning_days <= 4:
        return "High"
    elif next_cleaning_days <= 9:
        return "Medium"
    else:
        return "Low"


def predict_cleaning(
    efficiency: float,
    temperature: float,
    aqi: int,
    moisture: float,
    dust_detected: int
) -> dict:
    """
    Run prediction using the trained model.
    Season is derived automatically from current date.
    Returns next_cleaning_datetime and severity.
    """

    now = datetime.now(timezone.utc)
    season = get_season(now.month)

    # --- MOCK mode if model not loaded ---
    if model is None:
        next_cleaning_days = 5.0
        severity = "Medium"
        scheduled = (now + timedelta(days=5)).replace(
            hour=6, minute=0, second=0, microsecond=0
        )
        return {
            "next_cleaning_days": next_cleaning_days,
            "next_cleaning_datetime": scheduled,
            "severity": severity,
            "mock": True
        }

    # --- Build feature DataFrame (exact order matters) ---
    features = pd.DataFrame([{
        "efficiency": efficiency,
        "temperature": temperature,
        "aqi": aqi,
        "moisture": moisture,
        "dust_detected": dust_detected,
        "season": season
    }])

    # --- Predict ---
    next_cleaning_days = float(model.predict(features)[0])

    # --- Calculate actual scheduled datetime ---
    scheduled = (now + timedelta(days=next_cleaning_days)).replace(
        hour=6, minute=0, second=0, microsecond=0
    )

    severity = get_severity(next_cleaning_days)

    return {
        "next_cleaning_days": round(next_cleaning_days, 2),
        "next_cleaning_datetime": scheduled,
        "severity": severity,
        "mock": False
    }