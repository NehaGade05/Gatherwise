from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

client = MongoClient(
    os.getenv("MONGODB_URI", "mongodb://localhost:27017"),
    serverSelectionTimeoutMS=2000,
)

db = client["smart_event_management"]

events_collection = db["events"]
registrations_collection = db["registrations"]
attendance_collection = db["attendance"]
