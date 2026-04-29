import motor.motor_asyncio
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "SolarPanelCleaning")

client = None
db = None

async def connect_db():
    global client, db
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    print(f"MongoDB connected: {DB_NAME}")

async def disconnect_db():
    global client
    if client:
        client.close()
        print("MongoDB disconnected.")

def get_db():
    return db
