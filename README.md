# Foodie

A responsive food delivery application built with React, Express, JWT authentication, and SQLite.

## Features

- Restaurant discovery, category filters, and search
- Customer registration and login
- JWT-protected account dashboard
- Order history and spending statistics
- Saved restaurant favorites
- Cart and checkout flow
- Responsive desktop and mobile layouts

## Run locally

1. Copy `.env.example` to `.env` and set the JWT secret.
2. Start both services:

```bash
npm install
npm run dev:all
```

Open `http://localhost:5173`. The API runs at `http://localhost:3001`.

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
