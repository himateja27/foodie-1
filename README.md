# Foodie

A responsive food delivery application built with React, Django REST, JWT authentication, and SQLite.

## Features

- Restaurant discovery, category filters, and search
- Customer registration and login
- JWT-protected account dashboard
- Order history and spending statistics
- Saved restaurant favorites
- Cart and checkout flow
- Responsive desktop and mobile layouts

## Run locally

1. Install the frontend and backend dependencies:

```bash
npm install
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
.venv/bin/python backend/manage.py migrate
```

2. Start both services:

```bash
npm run dev:all
```

Open `http://localhost:5173`. The Django API runs at `http://localhost:8000`. You can also open `http://localhost:8000/admin/`.

## Build

```bash
npm run build
```

## API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- `GET /api/restaurants`
- `GET /api/dashboard`
- `POST /api/orders`
- `POST /api/favorites/:restaurantId`
- `DELETE /api/favorites/:restaurantId`
