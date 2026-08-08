# 🍽️ MenuGen — Digital Menu Builder Platform

A full-stack digital menu builder platform for restaurant owners. Build an interactive digital menu, share it via QR code, and let customers browse it from their phones — no app required.

---

## 🗂️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React.js + Tailwind CSS v3 + React Router v6 |
| **Backend** | Python 3.10 + Flask |
| **Database** | PostgreSQL 17 + SQLAlchemy ORM |
| **Auth** | JWT via Flask-JWT-Extended |
| **QR Code** | Python `qrcode` + Pillow |
| **Uploads** | Local filesystem (Flask static serving) |
| **DnD** | @dnd-kit/core + @dnd-kit/sortable |
| **Animations** | Framer Motion |

---

## 📁 Project Structure

```
menu/
├── backend/
│   ├── app/
│   │   ├── __init__.py         # Flask App Factory
│   │   ├── config.py           # Configuration (reads from .env)
│   │   ├── models/
│   │   │   ├── __init__.py     # DB + all model imports
│   │   │   ├── user.py
│   │   │   ├── restaurant.py
│   │   │   ├── category.py
│   │   │   └── menu_item.py
│   │   └── routes/
│   │       ├── auth.py         # /api/auth/*
│   │       ├── restaurant.py   # /api/restaurant/*
│   │       ├── category.py     # /api/categories/*
│   │       ├── item.py         # /api/items/* + /api/categories/<id>/items
│   │       └── public.py       # /menu/<slug> (public, no auth)
│   ├── uploads/                # Uploaded logos and item images
│   ├── .env                    # Environment secrets
│   ├── db_seed.py              # Demo data seeder
│   └── run.py                  # Server entry point
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── services/
    │   │   └── api.js          # Axios client with JWT interceptors
    │   ├── components/
    │   │   ├── DashboardLayout.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── MenuBuilder.jsx  # Drag-and-drop menu management
    │   │   ├── LogoUpload.jsx
    │   │   ├── QRCodeGenerator.jsx
    │   │   └── PublicMenu.jsx   # Customer-facing, no auth
    │   ├── App.jsx
    │   └── index.css
    └── tailwind.config.js
```

---

## ⚙️ Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- PostgreSQL 17 running locally on port 5432

---

## 🚀 Setup Instructions

### 1. Clone / Navigate to the project

```bash
cd menu/
```

### 2. Backend Setup

```bash
cd backend

# (Optional) Create and activate a virtualenv
python -m venv .venv
.\.venv\Scripts\activate    # Windows
# source .venv/bin/activate  # Linux/Mac

# All required packages are already installed globally
# If starting fresh, install:
# pip install flask flask-sqlalchemy flask-migrate flask-jwt-extended flask-cors flask-bcrypt python-dotenv qrcode pillow psycopg2-binary

# Verify your .env file is configured correctly:
cat .env
```

The `.env` file should contain:

```
FLASK_APP=run.py
FLASK_ENV=development
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/menugen
JWT_SECRET_KEY=super-secret-jwt-key-menugen-2026
UPLOAD_FOLDER=C:\path\to\menu\backend\uploads
PORT=5000
```

### 3. Database Setup

The `menugen` database has already been created. Run the seeder to populate demo data:

```bash
python db_seed.py
```

This creates:
- **User**: `owner@menugen.com` / `password123`
- **Restaurant**: "Bella Italia" with slug `bella-italia`
- **4 Categories**: Starters, Mains, Desserts, Drinks
- **9 Menu Items** with detailed descriptions and prices

### 4. Start the Flask API Server

```bash
python run.py
```

Flask starts at: **http://localhost:5000**

### 5. Frontend Setup

```bash
cd ..\frontend

# All packages are already installed
# If starting fresh, run:
# npm install

npm run dev
```

React Vite dev server starts at: **http://localhost:5173**

---

## 🔌 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user + restaurant |
| POST | `/api/auth/login` | Login + get JWT token |

### Restaurant
| Method | Endpoint | Description |
|---|---|---|
| PUT | `/api/restaurant/profile` | Update restaurant name |
| POST | `/api/restaurant/logo` | Upload logo (multipart) |
| GET | `/api/restaurant/qrcode` | Generate QR Code PNG |

### Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/<id>` | Rename category |
| DELETE | `/api/categories/<id>` | Delete category (cascade) |
| PUT | `/api/categories/reorder` | Update display order |

### Menu Items
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories/<id>/items` | List items in category |
| POST | `/api/categories/<id>/items` | Add item (supports image) |
| PUT | `/api/items/<id>` | Edit item |
| DELETE | `/api/items/<id>` | Delete item |
| PUT | `/api/items/reorder` | Update item display order |

### Public (No Auth)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/menu/<slug>` | Full public restaurant menu |

---

## 🔑 Demo Credentials

After running `db_seed.py`:

```
Email:    owner@menugen.com
Password: password123

Public Menu URL: http://localhost:5173/menu/bella-italia
```

---

## 📱 Features

- **Dashboard** — Premium dark-mode sidebar interface
- **Menu Builder** — Drag-and-drop categories and items, availability toggles
- **Logo Upload** — Drag-and-drop restaurant logo branding
- **QR Code** — Download PNG or print a professional table tent card
- **Public Menu** — Beautiful mobile-first menu for customers with search and item detail modals

---

## 📸 Screenshots

Navigate to [http://localhost:5173](http://localhost:5173) after starting both servers.

---

*Built with MenuGen — The digital menu platform for modern restaurants.*
