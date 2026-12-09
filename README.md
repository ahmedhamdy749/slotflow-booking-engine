Markdown
# SlotFlow

SlotFlow is a multi-tenant scheduling and booking management application built with a React (Vite) frontend and a Django REST Framework backend. It enables organizations to manage their team members, define bookable services, and handle appointment bookings within isolated organization workspaces.

## What It Does

- **Authentication & Session Handling:** Authenticates users via token endpoints, refreshes session tokens, and restores active session state across page reloads.
- **Multi-Tenant Organization Isolation:** Allows users to switch between organizations and scopes requests to the active organization using the `X-Organization-Slug` header.
- **Member Management:** Lists organization members and supports adding new members to the active organization.
- **Service & Booking Workflows:** Supports creating and listing organization services (name, duration in minutes, price, description) and creating/viewing bookings linked to a service and start time (with backend-calculated end time and booking status).
- **RTL/LTR Layout Support:** Uses a centralized design system (`src/index.css`) with RTL layout support and explicit LTR isolation for technical identifiers, numbers, and date/time inputs.

## Tech Stack & Tools

- **Frontend:** React, Vite, Axios (`apiClient`), CSS custom properties (`src/index.css`)
- **Backend:** Python, Django, Django REST Framework (`DefaultRouter`, `ModelViewSet`, `ModelSerializer`)
- **Version Control & Tooling:** Git, GitHub, npm

## What SlotFlow Provides Out of the Box

- Clean separation between API client calls (`authOrg.js` / `client.js`), page views (`LoginPage`, `DashboardPage`), and domain sections (`OrgSwitcher`, `OrgMembersSection`, `OrgServicesSection`, `OrgBookingsSection`).
- Organization-scoped endpoints for services and bookings (`/api/organizations/<slug>/services/` and `/api/organizations/<slug>/bookings/`) alongside organization and member endpoints.
- Consistent UI components and feedback states for loading, validation/API errors, and empty states.

## Project Structure

```text
slotflow/
├── backend/                  # Django project & DRF apps (auth, organizations, services/bookings)
│   ├── manage.py
│   └── ...
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── api/              # API client and auth/organization/service/booking requests
│   │   ├── components/       # OrgSwitcher, OrgMembersSection, OrgServicesSection, OrgBookingsSection
│   │   ├── pages/            # LoginPage, DashboardPage
│   │   ├── index.css         # Design system tokens, utilities, and RTL/LTR rules
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
Running the Project Locally
1. Backend Setup (Django)
Bash
cd backend
python -m venv .venv
source .venv/bin/activate      # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
2. Frontend Setup (React + Vite)
Bash
cd frontend
npm install
npm run dev
Open the local Vite URL printed in the terminal (typically http://localhost:5173) and ensure the backend API is running at http://127.0.0.1:8000.
