from datetime import datetime, timedelta, timezone
from uuid import uuid4

from bson import ObjectId
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError

from database import attendance_collection, client, events_collection, registrations_collection

app = FastAPI(title="Gatherwise Event Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Event(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    description: str = Field(default="", max_length=2000)
    date: str
    time: str
    venue: str = Field(min_length=2, max_length=200)
    capacity: int = Field(ge=1, le=100000)
    category: str = Field(default="Conference", max_length=60)


class Registration(BaseModel):
    event_id: str
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=254)


class CheckIn(BaseModel):
    qr_code: str = Field(min_length=8, max_length=100)


def _serialize_event(event):
    event["id"] = str(event.pop("_id"))
    return event


@app.get("/")
def home():
    return {"message": "Gatherwise Event Management API is working"}


@app.get("/api/test")
def test():
    try:
        client.admin.command("ping")
        return {"message": "MongoDB connected successfully"}
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="MongoDB is unavailable") from error


@app.get("/api/events")
def get_events():
    try:
        events = list(events_collection.find().sort("date", 1).limit(500))
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to load events") from error
    return [_serialize_event(event) for event in events]


@app.post("/api/events", status_code=201)
def create_event(event: Event):
    event_data = event.model_dump()
    event_data.update(
        attendees=0,
        status="Published",
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    try:
        result = events_collection.insert_one(event_data)
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to save event") from error
    event_data.pop("_id", None)
    return {**event_data, "id": str(result.inserted_id)}


@app.post("/api/registrations", status_code=201)
def register_attendee(registration: Registration):
    if not ObjectId.is_valid(registration.event_id):
        raise HTTPException(status_code=404, detail="Event not found")

    try:
        event = events_collection.find_one({"_id": ObjectId(registration.event_id)})
        if event is None:
            raise HTTPException(status_code=404, detail="Event not found")
        if registrations_collection.count_documents({"event_id": registration.event_id}) >= event["capacity"]:
            raise HTTPException(status_code=409, detail="This event is full")
        if registrations_collection.find_one(
            {"event_id": registration.event_id, "email": registration.email}
        ):
            raise HTTPException(status_code=409, detail="This email is already registered")

        attendee = {
            **registration.model_dump(),
            "qr_code": uuid4().hex,
            "registered_at": datetime.now(timezone.utc).isoformat(),
            "checked_in": False,
        }
        result = registrations_collection.insert_one(attendee)
        events_collection.update_one(
            {"_id": ObjectId(registration.event_id)}, {"$inc": {"attendees": 1}}
        )
    except HTTPException:
        raise
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to register attendee") from error
    attendee.pop("_id", None)
    attendee["id"] = str(result.inserted_id)
    return attendee


@app.get("/api/registrations")
def get_registrations():
    try:
        records = list(
            registrations_collection.find().sort("registered_at", -1).limit(1000)
        )
        event_ids = {
            ObjectId(record["event_id"])
            for record in records
            if ObjectId.is_valid(record.get("event_id", ""))
        }
        event_names = {
            str(event["_id"]): event["title"]
            for event in events_collection.find({"_id": {"$in": list(event_ids)}})
        }
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to load attendees") from error

    for record in records:
        record["id"] = str(record.pop("_id"))
        record["event_title"] = event_names.get(record.get("event_id"), "Event")
    return records


@app.post("/api/attendance/check-in")
def check_in_attendee(check_in: CheckIn):
    try:
        attendee = registrations_collection.find_one({"qr_code": check_in.qr_code})
        if attendee is None:
            raise HTTPException(status_code=404, detail="Ticket QR code was not found")
        if attendee.get("checked_in"):
            raise HTTPException(status_code=409, detail="This ticket has already been checked in")

        registrations_collection.update_one(
            {"_id": attendee["_id"]}, {"$set": {"checked_in": True}}
        )
        attendance_collection.insert_one(
            {
                "registration_id": str(attendee["_id"]),
                "event_id": attendee["event_id"],
                "checked_in_at": datetime.now(timezone.utc).isoformat(),
            }
        )
    except HTTPException:
        raise
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to check in attendee") from error
    return {"message": "Attendee checked in successfully", "name": attendee["name"]}


@app.get("/api/analytics")
def get_analytics():
    try:
        event_count = events_collection.count_documents({})
        registration_count = registrations_collection.count_documents({})
        checked_in_count = registrations_collection.count_documents({"checked_in": True})
        today = datetime.now(timezone.utc).date()
        week_start = today - timedelta(days=6)
        week_start_iso = datetime.combine(
            week_start, datetime.min.time(), tzinfo=timezone.utc
        ).isoformat()
        daily_counts = {
            entry["_id"]: entry["count"]
            for entry in registrations_collection.aggregate(
                [
                    {"$match": {"registered_at": {"$gte": week_start_iso}}},
                    {
                        "$group": {
                            "_id": {"$substr": ["$registered_at", 0, 10]},
                            "count": {"$sum": 1},
                        }
                    },
                ]
            )
        }
    except PyMongoError as error:
        raise HTTPException(status_code=503, detail="Unable to load analytics") from error
    return {
        "total_events": event_count,
        "total_registrations": registration_count,
        "checked_in": checked_in_count,
        "attendance_rate": round(checked_in_count / registration_count * 100, 1)
        if registration_count
        else 0,
        "registrations_last_7_days": [
            {
                "date": (week_start + timedelta(days=day)).isoformat(),
                "count": daily_counts.get(
                    (week_start + timedelta(days=day)).isoformat(), 0
                ),
            }
            for day in range(7)
        ],
    }
