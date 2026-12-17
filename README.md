# TripGenie AI ✈️

An AI-powered travel planning web app. Enter a destination, trip length, budget and interests, and TripGenie generates a day-by-day itinerary with food, hotel areas, transport tips and an estimated budget.

> **Status:** in development

## Features
- **AI itinerary generation** with Google Gemini: morning, afternoon and evening plans for 1 to 21 days and 1 to 20 travellers, tailored to budget level, travel style and interests
- **Budget planning** endpoint for trip cost estimates
- **My Trips:** save, view, edit and delete generated trips
- **Saved hotels** list per user
- **Wishlist** and **contact** modules
- **JWT authentication** (30-minute access tokens, 7-day refresh tokens)
- Input validation, automatic fallback to a backup Gemini model, and repair of malformed AI JSON

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Bootstrap 5 |
| Backend | Python, Django, Django REST Framework, SimpleJWT, django-cors-headers |
| Database | MySQL |
| AI | Google Gemini API (`google-genai`) |

## Project structure
```
TRIPGENIE_AI/
├── Backend/    Django project: config, accounts, trips, wishlist, contact
└── frontend/   React + Vite app
```

## Getting started

**Requirements:** Python 3, Node.js, MySQL and a Gemini API key.

### Backend
```bash
cd Backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers mysqlclient python-dotenv google-genai json-repair
```

Create a MySQL database `tripgenie_db` and a user `tripgenie_user`, then add a `.env` file in `Backend/`:
```
DJANGO_SECRET_KEY=your-secret-key
DEBUG=True
DB_PASSWORD=your-mysql-password
GEMINI_API_KEY=your-gemini-api-key
```

```bash
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
The app runs at http://localhost:5173.

## API overview (trips)
All endpoints require a JWT access token.

| Route | Purpose |
|---|---|
| `/` | List and create trips |
| `/<id>/` | Trip detail |
| `/generate/` | Generate an AI itinerary (POST) |
| `/budget/` | Generate a budget estimate |
| `/saved-hotels/` | List and save hotels |
| `/saved-hotels/<id>/` | Delete a saved hotel |

## Roadmap
- Finish AI itinerary and budget planning screens
- Deployment

## Author
**Muhammed Afthab KT**, Full Stack Developer and AI Engineer
Portfolio: https://afthabs-portfolio.vercel.app · GitHub: [@afthabsdigiworld](https://github.com/afthabsdigiworld)
