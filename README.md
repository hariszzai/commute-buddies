# Commute Buddies 🚗💨
> **Connecting Working Professionals across Delhi NCR Based on Route-Corridor Overlap, Commute Schedules, and Compatibility.**

Commute Buddies is a route-based commute matching platform specifically designed for urban professionals in **Gurgaon, Noida, Delhi, Ghaziabad, and Faridabad**. Unlike traditional apps that match users based on simple radius distance from origin or destination, Commute Buddies uses a **spatial corridor matching engine** to calculate the actual road overlap percentage along shared highways (such as NH-48, Outer Ring Road, DND Flyway, and Noida-Greater Noida Expressway).

---

## 🌟 Key Highlights & Architecture

### 1. Route-Based Spatial Matching Engine
- **Corridor Overlap Calculation**: Samples road coordinates from route polylines and computes the percentage of the journey traveling within the shared transit buffer ($\le 2\text{ km}$).
- **Vector Direction Alignment**: Validates that commuters travel in the same general direction via cosine similarity ($\vec{v}_A \cdot \vec{v}_B > 0.4$).
- **Departure Time Window**: Scores schedule alignment with customizable flexibility windows ($\pm 15$ to $\pm 30$ mins).
- **Carpool Role Synergy**: Matches Driver $\leftrightarrow$ Passenger, mutual carpoolers (alternating driving), or public transit companions (Delhi Metro / shared cabs).
- **Social Compatibility**: Matches shared interests (`#Tech`, `#Startups`, `#Podcasts`, `#Cricket`), conversation styles, and safety preferences (including **Women-Only Commute Mode**).

### 2. Routing Service Abstraction (`IRoutingService`)
- Provides a clean interface separating the routing provider from the matching logic.
- **OSRM Provider**: Connects to OpenStreetMap / OSRM routing engine to fetch real-world road geometries, distances, and traffic durations.
- **Corridor Router Fallback**: Realistic urban road waypoint interpolation along NCR expressways to guarantee zero-downtime offline operation.

### 3. Full-Stack Tech Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router v6, TanStack Query, Axios, Lucide React, Leaflet & React Leaflet.
- **Backend**: Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic, Pytest.
- **Security**: Cryptographically secure PBKDF2-SHA256 password hashing with 100,000 stretch iterations and signed JWT bearer tokens.
- **Database**: SQLite for local developer velocity; fully compatible with PostgreSQL + PostGIS via `DATABASE_URL`.

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.12+
- Node.js 18+ and npm

### 1. Running the Backend Server
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API will start at `http://127.0.0.1:8000`.
- API Docs (Swagger UI): `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 2. Running the Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173` in your browser.

---

## 👥 Seed Demo Commuter Accounts

The application automatically seeds realistic Delhi NCR commuter profiles on startup so you can immediately experience corridor matching:

| Commuter | Route Corridor | Departure | Role | Email | Password |
|---|---|---|---|---|---|
| **Aarav Sharma** | Indirapuram &rarr; Cyber City Gurgaon (via NH-24 & Ring Rd) | 08:30 AM | Driver | `aarav@example.com` | `Password123!` |
| **Priya Malhotra** | Vaishali Sec 4 &rarr; Cyber Hub Gurgaon | 08:35 AM | Passenger | `priya@example.com` | `Password123!` |
| **Rohan Verma** | Noida Sec 62 &rarr; Golf Course Road Gurgaon | 08:45 AM | Both | `rohan@example.com` | `Password123!` |
| **Ananya Gupta** | South Extension &rarr; DLF Cyber City | 08:40 AM | Driver | `ananya@example.com` | `Password123!` |
| **Vikramaditya Rao** | Dwarka Sec 21 &rarr; Cyber City | 08:50 AM | Companion (Metro/Cab) | `vikram@example.com` | `Password123!` |

*(One-click demo login pills are available directly on the `/login` page).*

---

## 🧪 Testing

### Backend Unit & Integration Tests (Pytest)
```bash
cd backend
python -m pytest -v tests
```
Tests cover:
- User registration & password confirmation validation
- Duplicate email prevention
- JWT login & protected current-user endpoint (`/api/v1/auth/me`)
- Profile update & preference management
- Commute creation & routing geometry calculation
- Route corridor matching engine & scoring
- Connection request lifecycle (Send &rarr; Accept)
- In-app chat messaging between accepted connections

### Frontend Unit & Component Tests (Vitest)
```bash
cd frontend
npm run test
```
Tests cover:
- Landing page rendering & hero CTA flows
- `MatchCard` component with compatibility breakdown & route overlap percentages

---

## 🗺️ Project Structure

```
commute_buddies/
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── auth.py         # Registration, login, /me, JWT
│   │   │   ├── profile.py      # Profile management & preferences
│   │   │   ├── commutes.py     # Commute routes & preview
│   │   │   ├── matches.py      # Route-based matching engine endpoint
│   │   │   ├── connections.py  # Connection requests lifecycle
│   │   │   └── messages.py     # In-app chat messaging
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── services/
│   │   │   ├── auth_service.py # PBKDF2 hashing & JWT
│   │   │   ├── matching_engine.py # Corridor overlap & scoring
│   │   │   ├── routing/        # IRoutingService abstraction
│   │   │   └── seed_data.py    # Sample NCR commuters
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/                  # Pytest test suite
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Navbar, Footer
│   │   │   ├── map/            # RouteMap, MatchComparisonMap, LocationPickerMap
│   │   │   └── matching/       # MatchCard, ConnectModal
│   │   ├── context/            # AuthContext
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, DashboardPage, CommuteSetupPage, MatchesPage, ConnectionsPage, ChatPage, ProfilePage
│   │   ├── services/           # Axios API client
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```
