# Gatherwise — Smart event management

Gatherwise is an event planning and collaboration dashboard for academic and corporate teams. It includes event creation, registration, attendee check-in, scheduling, and reporting.

## Run locally

Requirements: Node.js, Python 3.10+, and MongoDB.

1. Configure MongoDB by setting `MONGODB_URI` in `backend/.env`. For example:

   ```env
   MONGODB_URI=mongodb://localhost:27017
   ```

2. Install and start the API:

   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. In a second terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

Open the Vite URL shown in the terminal. The frontend proxies `/api` requests to `http://127.0.0.1:8000`. If the API is unavailable, the dashboard displays sample data in demo mode.

## API

- `GET /api/events` and `POST /api/events` — list and create events
- `GET /api/registrations` and `POST /api/registrations` — list attendees and register an attendee with a ticket code
- `POST /api/attendance/check-in` — check in a ticket using its QR code value
- `GET /api/analytics` — event, registration, and attendance totals, including daily registrations for the last seven days
- `GET /api/test` — verify the MongoDB connection

Interactive API documentation is available at `http://127.0.0.1:8000/docs`.
