<div align="center">

# 🚚 TransitOps

### Smart Fleet Operations & Compliance Management Platform

> **An enterprise-grade transport operations platform developed for the ODOO Smart Transport Operations Hackathon.**

TransitOps streamlines fleet operations by combining vehicle management, driver compliance, intelligent dispatch planning, maintenance tracking, financial analytics, and operational intelligence into one unified platform.

---

![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=for-the-badge&logo=sqlite)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python)
![Tailwind CSS](https://img.shields.io/badge/UI-TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss)

</div>

---

# 📖 Table of Contents

- [Problem Statement](#-problem-statement)
- [About TransitOps](#-about-transitops)
- [Why TransitOps?](#-why-transitops)
- [Key Highlights](#-key-highlights)
- [Core Features](#-core-features)
- [Fleet Intelligence](#-fleet-intelligence)
- [Business Rules](#-business-rules)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Demo Credentials](#-demo-credentials)
- [Screenshots](#-screenshots)
- [Future Scope](#-future-scope)
- [License](#-license)

---

# 🎯 Problem Statement

Fleet operators often manage vehicles, drivers, maintenance schedules, dispatch operations, fuel expenses, compliance records, and financial reporting using disconnected systems.

This results in:

- Manual dispatch planning
- Compliance violations
- Delayed maintenance
- Poor operational visibility
- Increased operational costs
- Limited decision support

TransitOps addresses these challenges by providing a centralized, intelligent fleet management platform with role-based access, operational analytics, compliance monitoring, and automated business workflows.

---

# 🚚 About TransitOps

TransitOps is a full-stack Fleet Operations & Compliance Management platform designed to simplify day-to-day transport management for logistics companies.

Instead of functioning as a simple CRUD application, TransitOps models real operational workflows.

The platform automatically enforces business rules, validates fleet operations, updates operational states, calculates fleet analytics, generates financial reports, and assists users through intelligent operational recommendations.

The application was designed following enterprise software principles while remaining lightweight, responsive, and easy to demonstrate during the ODOO Hackathon.

---

# 💡 Why TransitOps?

TransitOps focuses on **operational correctness**, not just data management.

Unlike traditional fleet CRUD applications, the system actively monitors fleet conditions and enforces business constraints.

Examples include:

- Drivers with expired licenses cannot be dispatched.
- Vehicles under maintenance cannot be assigned to trips.
- Capacity limits are automatically validated.
- Vehicle and driver statuses update automatically throughout the trip lifecycle.
- Fleet Intelligence continuously analyzes operational data and surfaces actionable recommendations.
- Compliance alerts notify managers before operational issues become critical.

The objective is to assist fleet managers in making faster, safer, and more informed operational decisions.

---

# ✨ Key Highlights

## 🚛 Fleet Operations

- Vehicle Management
- Driver Management
- Trip Planning
- Dispatch Workflow
- Maintenance Scheduling
- Fuel Tracking
- Expense Management

---

## 🔐 Enterprise Security

- JWT Authentication
- Role Based Access Control (RBAC)
- Protected API Endpoints
- Secure Password Hashing

---

## 📊 Business Intelligence

- Live KPI Dashboard
- Fleet Health Index
- Operational Analytics
- Revenue Tracking
- ROI Calculations
- Fuel Trend Analysis

---

## 🧠 Fleet Intelligence

A built-in recommendation engine continuously analyzes operational data and generates intelligent recommendations.

Examples include:

- Driver license expiration warnings
- Maintenance due alerts
- High mileage notifications
- Best performing vehicles
- Lowest ROI vehicles
- Compliance risks
- Operational recommendations

---

## 📈 Reporting

- Interactive Reports
- PDF Export
- CSV Export
- Revenue Summary
- Operational Cost Analysis
- Vehicle Performance Analysis

---

## 🎨 Modern User Experience

- Responsive Design
- Dark / Light Theme
- Auto Refresh
- Notification Center
- Action Center
- Activity Timeline
- Toast Notifications
- Empty States
- Loading Skeletons

---

# 🚀 Core Features

TransitOps is built around real-world fleet operations rather than isolated CRUD functionality. Every module contributes to an integrated operational workflow.

---

## 🚛 Fleet Operations

### Vehicle Management

Manage the complete fleet lifecycle through an intuitive interface.

**Capabilities**

- Register new fleet vehicles
- Edit vehicle information
- Retire vehicles
- Track odometer readings
- Track acquisition cost
- Vehicle availability monitoring
- Vehicle status tracking

Vehicle statuses include:

- 🟢 Available
- 🚚 On Trip
- 🔧 In Shop
- ⚫ Retired

---

### 👨‍✈️ Driver Management

Maintain a centralized driver registry with compliance monitoring.

Features

- Driver registration
- License tracking
- Contact management
- Safety score tracking
- Driver suspension
- License expiry monitoring

Driver statuses include

- 🟢 Available
- 🚚 On Trip
- ⛔ Suspended

---

### 🚚 Trip Management

Trips represent the core operational workflow.

Every trip progresses through a complete lifecycle.

```
Draft
      ↓
Validated
      ↓
Dispatched
      ↓
Completed / Cancelled
```

The system automatically performs:

- Capacity validation
- Driver availability validation
- Vehicle availability validation
- License validation
- Source/Destination validation
- Revenue recording
- Odometer updates
- Fuel recording

---

### 🔧 Maintenance Management

Track preventive and corrective maintenance activities.

Features

- Schedule maintenance
- Track maintenance status
- Close maintenance tickets
- Maintenance cost tracking

Vehicle lifecycle automatically updates.

```
Available
      ↓
Maintenance Scheduled
      ↓
In Shop
      ↓
Maintenance Completed
      ↓
Available
```

---

### ⛽ Fuel Management

Maintain complete fuel consumption history.

Features

- Vehicle-wise fuel logs
- Fuel cost tracking
- Fuel efficiency calculations
- Historical fuel analytics

---

### 💰 Expense Management

Track operational expenses beyond fuel.

Examples include

- Repairs
- Insurance
- Tyres
- Registration
- Miscellaneous costs

Every expense contributes to operational cost reports.

---

# 🧠 Fleet Intelligence

Unlike traditional fleet management software, TransitOps continuously analyzes operational data to generate actionable recommendations.

The Fleet Intelligence engine evaluates:

- Vehicle utilization
- Driver compliance
- Maintenance schedules
- Revenue trends
- Fuel consumption
- Fleet health
- Operational risks

---

## Example Recommendations

```
⚠ Driver Rahul Sharma's license expires in 5 days.

⚠ Vehicle MH12AB1234 has crossed the maintenance threshold.

📈 Fleet utilization improved by 12%.

🏆 Best performing vehicle:
MH12AB1234

⚠ Highest maintenance cost:
MH14XY5521

📊 Fuel efficiency dropped this week.
```

The recommendations are generated dynamically from operational data rather than hardcoded messages.

---

# 📋 Business Rules

TransitOps enforces operational correctness through automatic business validations.

## Vehicle Rules

- Vehicle registration number must be unique.
- Retired vehicles cannot be dispatched.
- Vehicles under maintenance cannot be dispatched.
- Vehicles already on a trip cannot be assigned again.

---

## Driver Rules

- Driver license number must be unique.
- Invalid contact numbers are rejected.
- Expired licenses block dispatch.
- Suspended drivers cannot be assigned.
- Drivers already on a trip cannot be assigned again.

---

## Trip Rules

- Source and destination cannot be identical.
- Cargo capacity cannot exceed vehicle capacity.
- Only available vehicles may be dispatched.
- Only available drivers may be dispatched.
- Dispatch automatically updates statuses.
- Completing trips restores resource availability.

---

## Maintenance Rules

Scheduling maintenance automatically:

- Marks vehicle as **In Shop**
- Prevents trip assignment

Completing maintenance:

- Restores vehicle availability

---

## Financial Rules

Every trip contributes to:

- Revenue
- Fleet utilization
- Vehicle ROI
- Operational analytics

Fuel logs and expenses automatically affect:

- Operational costs
- Profitability reports
- Fleet analytics

---

# 🔐 Role Based Access Control (RBAC)

TransitOps follows enterprise-grade Role-Based Access Control.

| Role | Dashboard | Vehicles | Drivers | Trips | Maintenance | Fuel | Expenses | Reports |
|------|-----------|----------|----------|-------|-------------|------|----------|---------|
| 👑 Administrator | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 🚛 Fleet Manager | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 🛡 Safety Officer | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ |
| 💰 Financial Analyst | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |

Permissions are enforced at both:

- Frontend navigation
- Backend API authorization

ensuring secure enterprise-grade access control.

---

# 🏗️ System Architecture

```
                    ┌────────────────────┐
                    │     React + Vite   │
                    │  Responsive UI     │
                    └─────────┬──────────┘
                              │
                         Axios REST API
                              │
                    ┌─────────▼──────────┐
                    │      FastAPI       │
                    │ Authentication     │
                    │ Business Rules     │
                    │ Fleet Intelligence │
                    │ Reporting Engine   │
                    └─────────┬──────────┘
                              │
                         SQLModel ORM
                              │
                    ┌─────────▼──────────┐
                    │      SQLite        │
                    │ Fleet Database     │
                    └────────────────────┘
```

---

# 📸 Application Screenshots

> Replace the placeholders below with screenshots captured from the running application.

## 🔐 Login

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/4c370bc2-011d-4f18-8ac2-c0633ff8e17b" />

---

## 📊 Dashboard

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/6b425a65-4a97-4370-80da-c955fcba16ce" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/d76f789f-9d24-4bb6-b26d-b1d4f2b7ebf3" />

---

## 🚛 Vehicle Management

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/fd336274-1754-42bb-8cab-ccdbf8e9d699" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/c4399a5e-118d-4dc9-898d-e91a6448a769" />

---

## 👨‍✈️ Driver Management

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/07d572de-1c4e-4a84-a2c7-2bb876197b23" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/7c461e38-4311-4481-98c1-4709fbdecc6a" />

---

## 🚚 Trip Management

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/75124938-d8f1-4102-8576-36d2eb314463" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/dbaab2b4-9b04-4c3d-b0ef-936252cd5eef" />

---

## 🔧 Maintenance

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/bd086b27-db3b-4c9a-8181-528df6765fa4" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/7713243d-cf28-4a8b-8438-7ef19c3c7224" />

---

## ⛽ Fuel Logs

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/35c27aa1-5aea-4bd1-a0c9-53298a0700fe" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/d82a99aa-84ba-4ada-aef2-4b16379ad3c4" />

---

## 💰 Expenses

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/1c35129e-acd4-437c-8481-ac59d5a44c66" />
<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/58020367-5d5a-4273-b8a4-56ab2a35a1c3" />

---

## 📈 Reports & Analytics

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/949fce8a-7f66-4ef5-969f-b824a5e252d6" />

---

## ⚙️ Settings

<img width="1917" height="929" alt="image" src="https://github.com/user-attachments/assets/11121178-0bf3-4f96-9918-5566f79bc036" />

---

# 🛠️ Technology Stack

TransitOps is built using a modern full-stack architecture focused on performance, maintainability, and scalability.

---

## Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | Component-based user interface |
| TypeScript | Type-safe frontend development |
| Vite | Fast development server and production builds |
| Tailwind CSS | Utility-first responsive styling |
| Lucide React | Modern icon library |
| Axios | REST API communication |
| React Router DOM | Client-side routing |
| Recharts | Interactive dashboards & analytics |
| jsPDF | Professional PDF report generation |
| html2canvas | PDF chart rendering support |

---

## Backend

| Technology | Purpose |
|------------|---------|
| FastAPI | High-performance REST API |
| SQLModel | ORM combining SQLAlchemy + Pydantic |
| SQLite | Lightweight relational database |
| JWT | Secure authentication |
| Python-JOSE | JWT token handling |
| Passlib / bcrypt | Password hashing |
| Pydantic | Request & response validation |
| Alembic | Database migrations (future-ready) |

---

## Development Tools

| Tool | Purpose |
|------|---------|
| Git | Version Control |
| GitHub | Source Code Hosting |
| VS Code | Development IDE |
| uv | Python package management |
| npm | Frontend package manager |
| Excalidraw | System design & wireframing |
| Magic Patterns | UI Prototyping |

---

# 📂 Project Structure

```
TransitOps/
│
├── backend/
│   │
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── settings.py
│   │   │
│   │   ├── db/
│   │   │   ├── models.py
│   │   │   ├── session.py
│   │   │   └── seed.py
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── drivers/
│   │   │   ├── expenses/
│   │   │   ├── fuel/
│   │   │   ├── maintenance/
│   │   │   ├── reports/
│   │   │   ├── trips/
│   │   │   └── vehicles/
│   │   │
│   │   └── main.py
│   │
│   ├── transitops.db
│   ├── pyproject.toml
│   └── main.py
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── screenshots/
│
├── docs/
│
└── README.md
```

---

# 🚀 Installation

## Prerequisites

Install the following software before running the project.

- Python 3.10+
- Node.js 18+
- npm
- Git

---

## Backend Setup

```bash
cd backend

python -m venv .venv

source .venv/bin/activate
# Windows
# .venv\Scripts\activate

pip install -r requirements.txt

python main.py
```

Backend starts on

```
http://localhost:8000
```

Swagger Documentation

```
http://localhost:8000/docs
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend starts on

```
http://localhost:5173
```

---

# 🔑 Demo Credentials

TransitOps provides multiple seeded users to demonstrate Role Based Access Control.

| Role | Email | Password |
|------|-------|----------|
| 👑 Administrator | admin@transitops.com | admin123 |
| 🚛 Fleet Manager | manager@transitops.com | manager123 |
| 🛡 Safety Officer | safety@transitops.com | safety123 |
| 💰 Financial Analyst | finance@transitops.com | finance123 |

---

# 🌐 API Overview

TransitOps exposes a RESTful API built using FastAPI.

## Authentication

```
POST /auth/login
POST /auth/register
```

---

## Dashboard

```
GET /dashboard
```

---

## Vehicles

```
GET /vehicles
POST /vehicles
PUT /vehicles/{id}
DELETE /vehicles/{id}
```

---

## Drivers

```
GET /drivers
POST /drivers
PUT /drivers/{id}
DELETE /drivers/{id}
```

---

## Trips

```
GET /trips
POST /trips
PATCH /trips/{id}/dispatch
PATCH /trips/{id}/complete
PATCH /trips/{id}/cancel
```

---

## Maintenance

```
GET /maintenance
POST /maintenance
PATCH /maintenance/{id}/complete
```

---

## Fuel Logs

```
GET /fuel
POST /fuel
```

---

## Expenses

```
GET /expenses
POST /expenses
```

---

## Reports

```
GET /reports
GET /reports/export/csv
GET /reports/export/pdf
```

---

# 🏆 Challenges Solved

Developing TransitOps involved implementing several real-world operational challenges beyond standard CRUD functionality.

### Business Logic Enforcement

- Enforced unique vehicle registration numbers.
- Enforced unique driver license numbers.
- Prevented dispatch of retired vehicles.
- Prevented dispatch of vehicles under maintenance.
- Prevented dispatch of suspended drivers.
- Prevented dispatch of drivers with expired licenses.
- Prevented assigning the same vehicle or driver to multiple active trips.
- Validated cargo capacity against vehicle capacity.
- Ensured trip source and destination are always different.

---

### Operational Automation

TransitOps automatically updates operational states without manual intervention.

Examples include:

- Dispatching a trip marks the vehicle and driver as **On Trip**.
- Completing a trip restores vehicle and driver availability.
- Scheduling maintenance marks the vehicle as **In Shop**.
- Completing maintenance restores vehicle availability.
- Dashboard KPIs update instantly after every operation.
- Fleet Health recalculates automatically.
- Reports and analytics reflect live operational data.

---

### Intelligent Decision Support

Rather than acting as a passive data management system, TransitOps actively assists fleet managers by identifying:

- Compliance risks
- Maintenance requirements
- Operational bottlenecks
- Fleet performance trends
- Revenue insights
- Low-performing assets

This helps managers make faster and more informed operational decisions.

---

# 🚀 Future Scope

TransitOps has been designed with scalability in mind.

Potential future enhancements include:

- 📧 Automated Email & SMS Notifications
- 📄 Vehicle Document Management (RC, Insurance, PUC)
- 📍 GPS Tracking & Live Vehicle Location
- 🗺️ Route Optimization
- 🤖 Predictive Maintenance using AI/ML
- ☁️ Cloud Deployment (Docker + Kubernetes)
- 📨 Push Notifications
- 📱 Mobile Application
- 📊 Advanced BI Dashboards
- 🌍 Multi-Organization Support

---

# 🎥 Demo Video

A complete demonstration video showcasing all major workflows is included with the hackathon submission.

The demo covers:

- Authentication
- Role-Based Access Control
- Dashboard
- Fleet Intelligence
- Vehicle Management
- Driver Management
- Trip Workflow
- Maintenance Workflow
- Fuel Logs
- Expenses
- Reports
- PDF & CSV Export
- Notification Center
- Settings
- Dark Mode

---

# 📈 Project Highlights

### Operational Features

- Vehicle Lifecycle Management
- Driver Lifecycle Management
- Trip Dispatch Workflow
- Maintenance Scheduling
- Fuel Tracking
- Expense Tracking

---

### Security

- JWT Authentication
- Role Based Access Control
- Protected API Routes
- Secure Password Hashing

---

### Business Intelligence

- Live Dashboard
- Fleet Health Score
- Fleet Intelligence Engine
- Action Center
- Activity Timeline
- Compliance Alerts
- KPI Cards
- Revenue Analytics
- ROI Analysis

---

### User Experience

- Responsive Design
- Dark & Light Themes
- Auto Refresh
- Toast Notifications
- Confirmation Dialogs
- Loading Skeletons
- Empty States
- Notification Center

---

### Reporting

- Interactive Reports
- CSV Export
- PDF Export
- Revenue Summary
- Cost Analysis
- Vehicle Performance Reports

---

# 📊 Project Statistics

| Metric | Value |
|---------|------:|
| User Roles | 4 |
| Vehicles (Seeded) | 25 |
| Drivers (Seeded) | 18 |
| Trips (Seeded) | 32 |
| Fuel Logs (Seeded) | 56 |
| Maintenance Records | 21 |
| Expense Records | 42 |
| Business Rules Implemented | 15+ |
| Dashboard Widgets | 10+ |
| Report Formats | 2 |

---

# 🤝 Acknowledgements

This project was developed as part of the **ODOO Smart Transport Operations Hackathon**.

Special thanks to:

- ODOO Hackathon organizers for the problem statement.
- The open-source communities behind React, FastAPI, SQLModel, Tailwind CSS, and the other technologies used in this project.

---

# 📜 License

This project was developed solely for educational and hackathon evaluation purposes.

Feel free to explore the source code for learning and demonstration purposes.

---

# 👨‍💻 Author

**Radhe Tare**

B.Tech Computer Science Engineering  
Medicaps University, Indore

- GitHub: *https://github.com/Radhetare*
- LinkedIn: *https://www.linkedin.com/in/radhe-tare/*

---

<div align="center">

## ⭐ If you found this project interesting, consider giving it a star!

### 🚚 TransitOps

**Smart Fleet Operations & Compliance Management Platform**

Built with ❤️ for the **ODOO Smart Transport Operations Hackathon**

</div>
