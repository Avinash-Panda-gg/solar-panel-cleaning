from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from datetime import datetime, timezone
from app.models.solar_model import SolarDataInput
from app.db.mongodb import get_db
from app.services.prediction_service import predict_cleaning
import traceback
import httpx
import os

router = APIRouter()

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
LAT = os.getenv("LAT")
LON = os.getenv("LON")


def serialize_doc(doc: dict) -> dict:
    """Convert MongoDB document to JSON-serializable dict."""
    for field in ["next_cleaning_datetime", "createdAt", "updatedAt"]:
        if doc.get(field) and isinstance(doc[field], datetime):
            doc[field] = doc[field].isoformat()
    doc["_id"] = str(doc["_id"])
    return doc


async def fetch_weather() -> dict:
    """
    Fetch current weather + AQI from OpenWeatherMap.
    Returns climate string and aqi int.
    Falls back to defaults if API unavailable.
    """
    if not OPENWEATHER_API_KEY or not LAT or not LON:
        print("⚠️  Missing OPENWEATHER_API_KEY or coordinates in .env — using defaults.")
        return {"climate": "Unknown", "aqi": 0}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            # --- Weather (climate) ---
            weather_res = await client.get(
                "https://api.openweathermap.org/data/2.5/weather",
                params={"lat": LAT, "lon": LON, "appid": OPENWEATHER_API_KEY}
            )
            weather_data = weather_res.json()
            condition = weather_data["weather"][0]["main"]  # e.g. "Rain", "Clear", "Clouds"

            climate_map = {
                "Clear":       "Sunny",
                "Clouds":      "Cloudy",
                "Rain":        "Rainy",
                "Drizzle":     "Rainy",
                "Thunderstorm":"Rainy",
                "Snow":        "Cloudy",
                "Mist":        "Foggy",
                "Fog":         "Foggy",
                "Haze":        "Foggy",
                "Wind":        "Windy",
            }
            climate = climate_map.get(condition, "Unknown")

            # --- Air Pollution (AQI) ---
            aqi_res = await client.get(
                "http://api.openweathermap.org/data/2.5/air_pollution",
                params={"lat": LAT, "lon": LON, "appid": OPENWEATHER_API_KEY}
            )
            aqi_data = aqi_res.json()
            # OpenWeatherMap AQI index: 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
            # Map to 0-300 scale for our model
            aqi_index = aqi_data["list"][0]["main"]["aqi"]
            aqi_map = {1: 25, 2: 75, 3: 125, 4: 200, 5: 280}
            aqi = aqi_map.get(aqi_index, 0)

            print(f"✅ Weather fetched: {climate}, AQI index: {aqi_index} → {aqi}")
            return {"climate": climate, "aqi": aqi}

    except Exception as e:
        print(f"⚠️  Weather API failed: {e} — using defaults.")
        return {"climate": "Unknown", "aqi": 0}


def is_raining(climate: str, moisture: float) -> bool:
    """Detect rain condition — skip cleaning if raining."""
    return climate == "Rainy" or moisture >= 85.0


# --- POST /api/solar-data ---
@router.post("/solar-data")
async def post_solar_data(payload: SolarDataInput):
    try:
        db = get_db()
        collection = db["solar_data"]
        now = datetime.now(timezone.utc)

        # --- Fetch weather (climate + aqi) ---
        weather = await fetch_weather()
        climate = weather["climate"]
        aqi = weather["aqi"]

        # --- Force clean override ---
        # If forceCleaningStatus is true, skip ML model entirely
        if payload.forceCleaningStatus:
            prediction = {
                "next_cleaning_days": 0,
                "next_cleaning_datetime": now,
                "severity": "High",
                "mock": False
            }
            print("⚡ Force clean triggered — skipping ML model.")

        # --- Rain override ---
        # If raining, panel is being cleaned naturally — push cleaning date far
        elif is_raining(climate, payload.moisture):
            from datetime import timedelta
            scheduled = (now + timedelta(days=14)).replace(hour=6, minute=0, second=0, microsecond=0)
            prediction = {
                "next_cleaning_days": 14,
                "next_cleaning_datetime": scheduled,
                "severity": "Low",
                "mock": False
            }
            print(f"🌧️  Rain detected — pushing cleaning to 14 days.")

        # --- Normal ML prediction ---
        else:
            prediction = predict_cleaning(
                efficiency=payload.efficiency,
                temperature=payload.temperature,
                aqi=aqi,
                moisture=payload.moisture,
                dust_detected=payload.dust_detected
            )

        # --- Build document ---
        document = payload.model_dump()
        document["climate"] = climate          # override with weather API value
        document["aqi"] = aqi                  # override with weather API value
        document["createdAt"] = now
        document["updatedAt"] = now
        document["next_cleaning_datetime"] = prediction["next_cleaning_datetime"]
        document["next_cleaning_days"] = prediction["next_cleaning_days"]
        document["severity"] = prediction["severity"]
        document["mock"] = prediction["mock"]

        # --- Save to MongoDB ---
        result = await collection.insert_one(document)

        # --- Fetch and serialize ---
        saved = await collection.find_one({"_id": result.inserted_id})
        saved = serialize_doc(saved)

        return JSONResponse(content={
            "message": "Data saved and prediction generated.",
            "data": saved
        })

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to save data: {str(e)}")


# --- GET /api/solar-data ---
@router.get("/solar-data")
async def get_solar_data():
    try:
        db = get_db()
        collection = db["solar_data"]

        latest = await collection.find_one(sort=[("createdAt", -1)])

        if not latest:
            raise HTTPException(status_code=404, detail="No data found.")

        latest = serialize_doc(latest)

        return JSONResponse(content={
            "message": "Data fetched successfully.",
            "data": latest
        })

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch data: {str(e)}")


# --- GET /api/solar-data/history?limit=10 ---
@router.get("/solar-data/history")
async def get_solar_history(limit: int = 10):
    try:
        db = get_db()
        collection = db["solar_data"]

        cursor = collection.find().sort("createdAt", -1).limit(limit)
        docs = await cursor.to_list(length=limit)

        if not docs:
            return JSONResponse(content={"message": "No history found.", "data": []})

        serialized = [serialize_doc(doc) for doc in docs]

        return JSONResponse(content={
            "message": f"Fetched {len(serialized)} records.",
            "data": serialized
        })

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")


# --- POST /api/force-clean ---
# Stores a force clean request — does NOT save fake sensor data
@router.post("/force-clean")
async def post_force_clean():
    try:
        db = get_db()
        collection = db["force_clean"]

        now = datetime.now(timezone.utc)

        # Only one active flag at a time — upsert
        await collection.update_one(
            {"_id": "flag"},
            {"$set": {"active": True, "requestedAt": now}},
            upsert=True
        )

        return JSONResponse(content={
            "message": "Force clean triggered.",
            "requestedAt": now.isoformat()
        })

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Force clean failed: {str(e)}")


# --- GET /api/force-clean/status ---
# RPi polls this to check if force clean was requested
@router.get("/force-clean/status")
async def get_force_clean_status():
    try:
        db = get_db()
        collection = db["force_clean"]

        flag = await collection.find_one({"_id": "flag"})
        active = flag.get("active", False) if flag else False

        return JSONResponse(content={"active": active})

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Status check failed: {str(e)}")


# --- POST /api/force-clean/reset ---
# RPi calls this after executing the clean to reset the flag
@router.post("/force-clean/reset")
async def reset_force_clean():
    try:
        db = get_db()
        collection = db["force_clean"]

        await collection.update_one(
            {"_id": "flag"},
            {"$set": {"active": False}},
            upsert=True
        )

        return JSONResponse(content={"message": "Force clean flag reset."})

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Reset failed: {str(e)}")