EventCheck Backend
FastAPI backend for EventCheck, a student event-management and ticketing application. The backend provides authentication, role-based access control, event management, ticket reservations, QR-code ticket validation, organizer statistics, and weather forecasts for eligible outdoor events.
This document covers the Backend folder only. Frontend setup and frontend-specific configuration are intentionally not included.
---
Contents
Overview
Backend structure
Technology stack
Requirements
Configuration
Installation
Database initialization
Running the API
API documentation and health check
API endpoints
Authentication and permissions
Main workflows
Database model
QR security
Weather service
Running tests
Common errors and troubleshooting
Security and deployment notes
Current implementation notes
---
Overview
The EventCheck backend exposes a REST API consumed by the React frontend.
Participant capabilities
Register and log in.
Browse published events and view published event details.
Reserve one ticket per event.
Retrieve their own tickets and QR tokens.
Organizer capabilities
Register using the configured organizer invitation code.
Log in.
Create events with ticket categories and capacities.
Update events they own.
View organizer dashboard statistics.
Validate QR tickets for events they own.
Request weather information for eligible outdoor events.
Platform capabilities
JWT bearer-token authentication.
Participant and organizer role checks.
PostgreSQL persistence through SQLAlchemy.
HMAC-signed QR tokens.
Atomic ticket-capacity updates and atomic ticket scanning.
Weather data from the Open-Meteo geocoding and forecast APIs.
---
Backend structure
```text
Backend/
├── .env.example
├── auth.py
├── dashboard.py
├── database.py
├── dependencies.py
├── events.py
├── init_db.py
├── main.py
├── models.py
├── pyproject.toml
├── qr_security.py
├── requirements.txt
├── reservations.py
├── schemas.py
├── security.py
├── tickets.py
├── weather_service.py
├── test_schemas.py
├── test_security_manual.py
└── tests/
    ├── conftest.py
    ├── test_api.py
    ├── test_auth.py
    ├── test_dependencies.py
    ├── test_models.py
    └── test_ticket_security_and_reservations.py
```
File responsibilities
File	Responsibility
`main.py`	Creates the FastAPI application, configures CORS, and registers routers.
`database.py`	Loads the database URL, creates the SQLAlchemy engine/session, and provides `get_db`.
`models.py`	Defines the User, Event, TicketCategory, and Ticket database models.
`schemas.py`	Defines Pydantic request and response schemas and validation rules.
`auth.py`	Participant registration, organizer registration, and login.
`security.py`	Password hashing/verification and JWT creation/decoding.
`dependencies.py`	Current-user lookup, optional authentication, role checks, and event ownership checks.
`events.py`	Event creation, public listing, event details, event updates, and weather endpoint.
`reservations.py`	Ticket reservation and capacity management.
`tickets.py`	QR validation and retrieval of the current participant's tickets.
`qr_security.py`	Generation and verification of HMAC-signed QR tokens.
`dashboard.py`	Organizer dashboard statistics and recent events.
`weather_service.py`	Calls Open-Meteo geocoding and forecast services.
`init_db.py`	Checks database connectivity and creates tables from SQLAlchemy metadata.
`tests/`	Automated tests for API, authentication, models, dependencies, reservations, and QR security.
---
Technology stack
Python — backend language.
FastAPI — REST API framework.
Uvicorn — ASGI development server.
SQLAlchemy — ORM and database access.
PostgreSQL — primary database.
Pydantic — request and response validation.
python-jose — JWT encoding and decoding.
pwdlib — password hashing and verification.
python-dotenv — environment-variable loading from `.env`.
psycopg — PostgreSQL driver.
httpx — HTTP requests to the weather service.
pytest — automated testing.
SQLite — lightweight database used by the automated test fixtures.
The exact package versions are pinned in `requirements.txt`.
---
Requirements
Install the following before setting up the backend:
Python 3.10 or newer (Python 3.12 is the configured formatting target).
PostgreSQL.
`pip`.
A terminal (PowerShell, Command Prompt, Bash, or equivalent).
Check the installed versions:
```bash
python --version
pip --version
```
Check that PostgreSQL is running and that you know the database name, username, password, host, and port.
---
Configuration
The backend reads its configuration from a `.env` file in the `Backend` directory. The `.env` file is not included in version control and must be created locally.
1. Create the environment file
From the `Backend` directory, copy `.env.example` to `.env`.
Windows PowerShell:
```powershell
Copy-Item .env.example .env
```
Linux/macOS:
```bash
cp .env.example .env
```
2. Configure `.env`
Use the following variables:
```dotenv
DATABASE_URL=postgresql+psycopg://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/YOUR_DB_NAME
JWT_SECRET=replace_with_a_long_random_secret
QR_HMAC_SECRET=replace_with_a_different_long_random_secret
ORGANIZER_REGISTRATION_CODE=replace_with_a_private_invitation_code
```
Variable	Required	Description
`DATABASE_URL`	Yes	SQLAlchemy PostgreSQL connection URL.
`JWT_SECRET`	Yes	Secret used to sign and verify JWT access tokens.
`QR_HMAC_SECRET`	Yes	Separate secret used to sign and verify QR ticket tokens.
`ORGANIZER_REGISTRATION_CODE`	Required for organizer registration	Private invitation code checked by `POST /auth/register/organizer`.
Replace all example values. Do not use the example secrets in a real deployment.
Generate secure secrets
A convenient way to generate random values is:
```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```
Run it separately for `JWT_SECRET`, `QR_HMAC_SECRET`, and the organizer invitation code. Keep the JWT and QR secrets different.
PostgreSQL URL format
```text
postgresql+psycopg://USERNAME:PASSWORD@HOST:5432/DATABASE_NAME
```
If the password contains URL-reserved characters (for example `@`, `/`, `:` or `#`), URL-encode those characters in the connection URL.
Never commit `.env` to Git or share its contents publicly.
---
Installation
Run the following commands from the `Backend` directory.
Windows PowerShell
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```
If PowerShell blocks virtual-environment activation, use the following for the current terminal session, if permitted by your machine's policy:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```
Windows Command Prompt
```bat
python -m venv .venv
.venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
```
Linux/macOS
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```
Requirements file encoding
`requirements.txt` should be saved as UTF-8 text. If `pip` reports a decoding error or unexpected null characters while reading it, open the file in an editor and use Save with Encoding → UTF-8, preserving the package list, then rerun:
```bash
pip install -r requirements.txt
```
---
Database initialization
Make sure PostgreSQL is running and that the database named in `DATABASE_URL` already exists.
From the `Backend` directory, with the virtual environment activated, run:
```bash
python init_db.py
```
The script:
Opens a database connection.
Executes a simple connectivity check.
Creates the tables declared in `models.py` if they do not already exist.
Expected successful output:
```text
Connecting to EventCheck database...
Database connection successful!
EventCheck tables created successfully!
```
> `Base.metadata.create_all()` creates missing tables; it is not a schema migration tool. It does not automatically add or alter columns in existing tables. If model definitions are changed later, use a proper migration strategy (such as Alembic) or apply a carefully planned database migration. Do not drop a database containing data just to resolve a schema mismatch.
---
Running the API
From the `Backend` directory, activate the virtual environment and run:
```bash
python -m uvicorn main:app --reload
```
The API runs locally at:
```text
http://127.0.0.1:8000
```
To use a different port:
```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8001
```
Stop the development server with `Ctrl+C`.
`--reload` is intended for local development, not production.
---
API documentation and health check
FastAPI automatically provides interactive OpenAPI documentation:
Swagger UI: `http://127.0.0.1:8000/docs`
ReDoc: `http://127.0.0.1:8000/redoc`
OpenAPI schema: `http://127.0.0.1:8000/openapi.json`
Health check:
```http
GET /health
```
Example response:
```json
{
  "status": "healthy",
  "application": "EventCheck"
}
```
Root endpoint:
```http
GET /
```
Example response:
```json
{
  "message": "Welcome to EventCheck API!"
}
```
The health endpoint confirms that the API process is responding. It does not currently perform a database connectivity check.
---
API endpoints
All paths below are relative to `http://127.0.0.1:8000`.
System
Method	Endpoint	Authentication	Description
`GET`	`/`	Public	API welcome message.
`GET`	`/health`	Public	Basic API health response.
Authentication
Method	Endpoint	Authentication	Description
`POST`	`/auth/register`	Public	Creates a participant account.
`POST`	`/auth/register/organizer`	Public + invitation code	Creates an organizer account when the invitation code is valid.
`POST`	`/auth/login`	Public	Verifies credentials and returns a JWT access token, role, and user details.
Participant registration request:
```json
{
  "name": "Alex Participant",
  "email": "participant@example.com",
  "password": "StrongPassword123"
}
```
Organizer registration request:
```json
{
  "name": "Taylor Organizer",
  "email": "organizer@example.com",
  "password": "StrongPassword123",
  "invite_code": "YOUR_PRIVATE_INVITATION_CODE"
}
```
Login request:
```json
{
  "email": "participant@example.com",
  "password": "StrongPassword123"
}
```
Successful login response structure:
```json
{
  "access_token": "<JWT_ACCESS_TOKEN>",
  "token_type": "bearer",
  "role": "participant",
  "user": {
    "id": 1,
    "name": "Alex Participant",
    "email": "participant@example.com"
  }
}
```
Use the returned token in protected requests:
```http
Authorization: Bearer <JWT_ACCESS_TOKEN>
```
The access token expires after 60 minutes.
Events
Method	Endpoint	Authentication	Description
`POST`	`/events`	Organizer	Creates a published event and its ticket categories.
`GET`	`/events`	Public	Lists published events, ordered by start time.
`GET`	`/events/{event_id}`	Public for published events; owner organizer can view their own non-published event	Returns event details.
`PATCH`	`/events/{event_id}`	Owning organizer	Updates supported event fields.
`GET`	`/events/{event_id}/weather`	Authenticated user	Returns a forecast for an eligible published outdoor event.
Create event request:
```json
{
  "title": "Student Technology Conference",
  "description": "A conference for students and technology enthusiasts.",
  "starts_at": "2027-01-15T10:00:00Z",
  "location": "Batna, Algeria",
  "is_outdoor": false,
  "categories": [
    {
      "name": "Standard",
      "capacity": 100
    },
    {
      "name": "VIP",
      "capacity": 20
    }
  ]
}
```
The event creation endpoint assigns the authenticated organizer as `organizer_id` and initially sets the event status to `published`.
Event update example:
```json
{
  "title": "Updated Student Technology Conference",
  "location": "University Campus, Batna",
  "is_outdoor": true
}
```
Only fields included in the PATCH body are updated. The current `EventUpdate` schema supports `title`, `description`, `starts_at`, `location`, and `is_outdoor`.
Reservations
Method	Endpoint	Authentication	Description
`POST`	`/events/{event_id}/reservations`	Participant	Reserves one ticket in a category for a published event.
Request:
```json
{
  "category_id": 1
}
```
Successful response:
```json
{
  "ticket_id": 42,
  "status": "VALID",
  "qr_token": "<SIGNED_QR_TOKEN>"
}
```
Reservation rules:
The event must exist and be published.
The selected category must belong to that event.
A participant can have only one ticket per event.
A category cannot exceed its capacity.
The reservation endpoint uses a conditional database update to increment `reserved_count` only when capacity remains.
Duplicate reservations and sold-out categories return `409 Conflict`.
Participant tickets and QR validation
Method	Endpoint	Authentication	Description
`GET`	`/tickets/me/tickets`	Participant	Returns the logged-in participant's tickets and signed QR tokens.
`POST`	`/tickets/validate`	Organizer	Validates and marks a ticket as used, provided the organizer owns the event.
Get current participant tickets:
```http
GET /tickets/me/tickets
Authorization: Bearer <PARTICIPANT_JWT>
```
Validate a QR ticket:
```http
POST /tickets/validate
Authorization: Bearer <ORGANIZER_JWT>
Content-Type: application/json
```
Request:
```json
{
  "qr_token": "<SIGNED_QR_TOKEN>"
}
```
Successful response:
```json
{
  "result": "accepted",
  "status": "USED",
  "scanned_at": "2027-01-15T09:45:00Z"
}
```
A QR token is the signed token string, not the numeric ticket ID. The token format is:
```text
<TOKEN_UUID>.<HMAC_SHA256_SIGNATURE>
```
Organizer dashboard
Method	Endpoint	Authentication	Description
`GET`	`/organizer/dashboard`	Organizer	Returns statistics and the organizer's three most recent events.
Response structure:
```json
{
  "total_events": 3,
  "registered_participants": 45,
  "tickets_scanned": 20,
  "upcoming_events": 2,
  "recent_events": [
    {
      "id": 3,
      "name": "Student Technology Conference",
      "date": "2027-01-15T10:00:00",
      "location": "Batna, Algeria",
      "attendees": 25,
      "status": "published"
    }
  ]
}
```
The values above are illustrative. Actual values are calculated from the database.
---
Authentication and permissions
The API uses JWT bearer authentication.
A user registers or logs in.
The login endpoint returns an access token.
The frontend sends that token in the `Authorization` header for protected endpoints.
`get_current_user` decodes the token and loads the user from the database.
Role dependencies restrict participant and organizer operations.
Event-owner checks ensure an organizer can only update their own events or scan tickets for their own events.
Role permissions
Operation	Participant	Organizer	Visitor
Register participant account	Yes	Yes	Yes
Register organizer account with invitation code	Yes	Yes	Yes
Browse published events	Yes	Yes	Yes
View published event details	Yes	Yes	Yes
Reserve a ticket	Yes	No	No
View own tickets	Yes	No	No
Create an event	No	Yes	No
Update own event	No	Yes	No
View organizer dashboard	No	Yes	No
Validate tickets for own events	No	Yes	No
Request weather for a published outdoor event	Authenticated	Authenticated	No
The API's role checks are enforced on the backend. Hiding a frontend navigation link is not a substitute for backend authorization.
---
Main workflows
Participant workflow
Register at `POST /auth/register`.
Log in at `POST /auth/login`.
Browse published events using `GET /events`.
View an event using `GET /events/{event_id}`.
Reserve a ticket using `POST /events/{event_id}/reservations`.
Save or display the returned signed `qr_token`.
Retrieve tickets later using `GET /tickets/me/tickets`.
Organizer workflow
Configure `ORGANIZER_REGISTRATION_CODE` in `.env`.
Register at `POST /auth/register/organizer` with the invitation code.
Log in at `POST /auth/login`.
Create an event using `POST /events`.
Review organizer statistics using `GET /organizer/dashboard`.
Update an owned event using `PATCH /events/{event_id}`.
Scan a participant's QR token using `POST /tickets/validate`.
Ticket scanning workflow
The participant receives a QR token after a successful reservation.
The QR token contains a ticket UUID and an HMAC signature.
The organizer's scanner submits the complete token to `/tickets/validate`.
The backend verifies the signature.
The backend finds the ticket and its event.
The backend checks that the logged-in organizer owns that event.
The backend changes the ticket from `VALID` to `USED` using a conditional update.
A second scan is rejected with `409 Conflict`.
---
Database model
The backend currently defines four SQLAlchemy models.
`users`
Column	Purpose
`id`	Primary key.
`name`	User's name.
`email`	Unique email address.
`password_hash`	Hashed password; the plain password is not stored.
`role`	`participant` or `organizer`.
`created_at`	Account creation timestamp.
`events`
Column	Purpose
`id`	Primary key.
`organizer_id`	Foreign key to the owning user.
`title`	Event title.
`description`	Optional event description.
`starts_at`	Event start date and time.
`location`	Event location text.
`is_outdoor`	Whether the event is outdoors.
`status`	Event status; event creation currently sets it to `published`.
`ticket_categories`
Column	Purpose
`id`	Primary key.
`event_id`	Foreign key to the event.
`name`	Category name.
`capacity`	Maximum number of reservations.
`reserved_count`	Number of reserved places.
A category name must be unique within an event. Database constraints prevent negative capacity/reservation counts and prevent `reserved_count` from exceeding `capacity`.
`tickets`
Column	Purpose
`id`	Primary key.
`user_id`	Participant who owns the ticket.
`event_id`	Related event.
`category_id`	Selected ticket category.
`token_id`	Unique internal token UUID.
`status`	`VALID`, `USED`, or `CANCELLED`.
`created_at`	Ticket creation timestamp.
`scanned_at`	Timestamp of successful validation, if scanned.
A database uniqueness constraint enforces one ticket per participant per event.
---
QR security
QR tokens are signed using HMAC-SHA256.
`qr_security.py` generates and verifies signed QR tokens.
The signing secret is loaded from `QR_HMAC_SECRET`.
The token contains a UUID and a hexadecimal HMAC signature.
`hmac.compare_digest` is used to compare signatures safely.
A token with an invalid signature is rejected.
A valid token must correspond to a ticket in the database.
Only the organizer who owns the ticket's event can validate it.
Ticket validation changes `VALID` to `USED` atomically to prevent repeated or simultaneous successful scans.
Keep `QR_HMAC_SECRET` private and stable. Changing it invalidates QR tokens generated with the previous secret.
---
Weather service
The weather feature uses the public Open-Meteo services:
Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
Forecast: `https://api.open-meteo.com/v1/forecast`
The `GET /events/{event_id}/weather` endpoint:
Requires an authenticated user.
Finds a published event.
Checks that `is_outdoor` is true.
Checks that the event date is today through seven days ahead.
Resolves the event's location using Open-Meteo geocoding.
Requests daily weather information.
Returns the event date, resolved location, weather code, maximum and minimum temperatures, and maximum precipitation probability.
Possible errors include:
`400` if the event is not outdoor or is outside the forecast window.
`404` if the event or location cannot be found, or the date is not available in the forecast.
`502` if the weather provider returns an HTTP error.
Weather data depends on the external provider and network connectivity. The endpoint does not guarantee a forecast for dates beyond the provider's available seven-day window.
---
Running tests
The automated tests use `pytest` and a temporary in-memory SQLite database configured in `tests/conftest.py`. They override the application's database dependency so tests do not need to write to the configured PostgreSQL database.
From the `Backend` directory, with the virtual environment activated:
```bash
pytest
```
For more detailed output:
```bash
pytest -v
```
To run a specific test module:
```bash
pytest tests/test_auth.py -v
pytest tests/test_ticket_security_and_reservations.py -v
```
The test suite includes checks for:
API health and route behaviour.
Registration and login.
Password and schema validation.
Role and authentication dependencies.
Database models and constraints.
Valid and modified QR signatures.
Organizer ownership checks during ticket validation.
Duplicate ticket scans.
Duplicate reservations.
Sold-out ticket categories.
A passing test suite verifies the tested cases in the test environment. It does not replace testing against a separately configured PostgreSQL database or end-to-end testing with the frontend.
---
Common errors and troubleshooting
`DATABASE_URL is missing from .env`
Confirm that the file is named `.env`, not `.env.txt`.
Confirm that it is inside the `Backend` directory.
Confirm that `DATABASE_URL` is set and has no surrounding quotes unless needed by your environment.
`JWT_SECRET is missing from .env` or `QR_HMAC_SECRET is missing from .env`
Add the missing variable to `Backend/.env`.
Restart Uvicorn after changing environment configuration.
PostgreSQL connection refused
Confirm that PostgreSQL is running.
Check host and port (usually `localhost:5432`).
Confirm the database exists and credentials are correct.
Check whether PostgreSQL accepts local TCP connections.
`ModuleNotFoundError`
Activate the backend virtual environment and reinstall dependencies:
```bash
python -m pip install -r requirements.txt
```
`pip` cannot decode `requirements.txt`
Save `requirements.txt` as UTF-8 text in your editor, keeping its package list, then rerun the install command.
`401 Unauthorized`
Confirm the request includes `Authorization: Bearer <token>`.
Log in again if the token has expired.
Confirm the token was not truncated or copied with extra characters.
`403 Forbidden`
The authenticated account may not have the required role, or an organizer may be trying to update or scan an event they do not own.
`409 Conflict` when reserving
The participant may already have a ticket for the event, or the selected ticket category may be sold out.
`400 Invalid QR signature`
Submit the complete signed `qr_token`, not the ticket ID, event ID, UUID alone, or QR image URL. Confirm that the backend is using the same `QR_HMAC_SECRET` that was used when the token was generated.
`409` when scanning a QR ticket
The ticket may already have been used. The backend intentionally rejects a second scan.
Weather endpoint returns `502`
The Open-Meteo service may be temporarily unavailable, or the backend may not have outbound network access.
---
Security and deployment notes
Before deploying outside local development:
Set strong, unique `JWT_SECRET` and `QR_HMAC_SECRET` values.
Keep `.env` out of Git. Do not put secrets in source code or frontend variables.
Use HTTPS.
Restrict CORS to the exact trusted frontend origin(s). `main.py` currently allows the local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`.
Replace the development organizer invitation code with a strong private value and rotate it if exposed.
Do not use `--reload` in production.
Configure production database backups and least-privilege database credentials.
Use a database migration tool for schema changes.
Review logging and avoid logging passwords, JWTs, QR tokens, or secret values.
Consider rate limiting and monitoring for public authentication and registration endpoints.
Deploy behind a production ASGI server/process manager and a TLS-terminating reverse proxy as appropriate.
---
Current implementation notes
The following details describe the backend source in this repository and are important when integrating or extending it:
Event end time: The current `Event` model and `EventCreate`/`EventResponse` schemas contain `starts_at` but do not define an `ends_at` field. The current backend therefore does not persist or return an event end time.
Event status: Event creation currently sets status to `published`. The `EventUpdate` schema does not currently expose `status`, so the PATCH endpoint cannot change an event's publication status through its current request schema.
Ticket categories: Categories are created with an event. The current PATCH endpoint updates only the event fields listed in `EventUpdate`; it does not add, remove, or edit ticket categories.
Organizer registration: Organizer registration is protected by a shared invitation code configured through `ORGANIZER_REGISTRATION_CODE`. This is an invitation-code mechanism, not a separate administrator approval workflow.
Weather access: The weather route currently requires any authenticated user; it is not restricted to the event's organizer.
Health check: `/health` returns an application status response and does not currently check the database.
Database initialization: `init_db.py` creates missing tables but does not migrate existing table structures.
Reservation expiry/cancellation: The current API does not expose a ticket cancellation or reservation-expiry endpoint.
Ticket validation: Successful scans update the ticket status to `USED`. The API rejects duplicate scans and checks event ownership.
These notes are included to keep this documentation aligned with the current backend implementation rather than describing planned or frontend-only functionality.
---
License and project information
EventCheck is a student event-management and ticketing project. Add the project's applicable license, contributors, and institutional details here if required by the project owner.