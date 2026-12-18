# EventCheck — Student Event Ticketing & QR Access Control

EventCheck is a web application designed to simplify student event management, ticket reservations, and event access control. It provides separate experiences for participants and organizers, including event discovery, ticket management, and QR code scanning.

## Features

### Participant
- Browse available events.
- View event details.
- Reserve event seats.
- Access personal tickets.
- Use QR codes for event entry.

### Organizer
- Create and manage events.
- Access an organizer dashboard.
- Scan and validate participant tickets using QR codes.
- Manage event access through ticket validation.

### Authentication & Access Control
- User registration and login.
- Role-based access for participants and organizers.
- Protected frontend routes.
- Token-based authentication.

## Technologies Used

### Frontend
- React 19
- Vite
- React Router
- Tailwind CSS
- Axios
- html5-qrcode
- qrcode.react

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Pydantic
- Uvicorn
- JWT authentication
- QR code security and validation

## Project Structure

```text
eventCheckwebApplication/
│
├── Backend/
│   ├── auth.py
│   ├── dashboard.py
│   ├── database.py
│   ├── dependencies.py
│   ├── events.py
│   ├── init_db.py
│   ├── main.py
│   ├── models.py
│   ├── reservations.py
│   ├── schemas.py
│   ├── security.py
│   ├── qr_security.py
│   ├── tickets.py
│   ├── weather_service.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── .env.example
│   └── vite.config.js
│
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:
- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone <REPOSITORY_URL>
cd eventCheckwebApplication
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Create and activate a virtual environment:

**Windows:**
```powershell
python -m venv .venv
.venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file based on `.env.example` and configure the required environment variables:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DATABASE
JWT_SECRET=your_secret_key
QR_HMAC_SECRET=your_qr_secret
```

Replace the example values with your actual database credentials and secure secrets.

Make sure your PostgreSQL database is available and configured before starting the application.

Start the backend server:

```bash
python -m uvicorn main:app --reload
```

The backend API will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Vite will display the local URL where the frontend is running, normally:

`http://localhost:5173`

## Building the Frontend

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection string |
| `JWT_SECRET` | Secret used for authentication tokens |
| `QR_HMAC_SECRET` | Secret used for QR token security |
| `VITE_API_URL` | Backend API URL used by the frontend |

**Important:** Never commit real `.env` files or expose secret keys and database credentials.

## API Health Check

The backend provides a health endpoint:

`GET /health`

A successful response indicates that the API is running.

## Screenshots

Screenshots of the application interface will be added here.

- Events Page
- Login and Registration
- Participant Tickets
- Organizer Dashboard
- Event Creation
- QR Scanner

## Team

Developed as a university project focused on student event management, ticket reservations, and QR-based access control.