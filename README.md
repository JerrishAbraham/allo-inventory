# Allo Inventory Reservation System

A concurrency-safe inventory reservation system built with Next.js, Prisma, and PostgreSQL.

This project simulates how modern e-commerce platforms temporarily reserve inventory during checkout to prevent overselling while still avoiding unnecessary stock depletion from abandoned carts.

---

# Problem Statement

In real-world checkout systems, payment processing can take several minutes due to:

- 3DS authentication
- UPI confirmations
- wallet redirects
- banking delays

If stock is deducted only after payment succeeds, multiple users may purchase the same final unit simultaneously.

If stock is deducted immediately on add-to-cart, inventory appears unavailable even though most carts are abandoned.

This project solves the problem using temporary inventory reservations.

---

# Features

- Multi-warehouse inventory management
- Product stock tracking per warehouse
- Temporary inventory reservations
- Reservation confirmation flow
- Reservation cancellation flow
- Automatic stock availability updates
- Concurrency-safe reservation logic
- PostgreSQL transactional consistency
- REST API using Next.js App Router

---

# Tech Stack

| Technology | Purpose |
|---|---|
| Next.js App Router | Frontend + API routes |
| TypeScript | Type safety |
| Prisma | ORM |
| PostgreSQL (Neon) | Database |
| Tailwind CSS | UI styling |
| Vercel | Deployment |

---

# Data Model

## Product

Represents sellable items.

## Warehouse

Represents physical storage locations.

## Inventory

Tracks stock for each product in each warehouse.

Contains:
- totalQuantity
- reservedQuantity

Available stock is calculated dynamically:

```text
available = totalQuantity - reservedQuantity
```

## Reservation

Represents temporary inventory holds during checkout.

Reservation states:
- PENDING
- CONFIRMED
- RELEASED

---

# API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List products and stock |
| POST | `/api/reservations` | Create reservation |
| POST | `/api/reservations/:id/confirm` | Confirm reservation |
| POST | `/api/reservations/:id/release` | Release reservation |
| GET | `/api/reservations/:id` | Get reservation details |

---

# Concurrency Strategy

The most critical part of the system is preventing overselling under concurrent requests.

This project uses a PostgreSQL transaction with an atomic conditional inventory update.

Example:

```sql
UPDATE "Inventory"
SET "reservedQuantity" = "reservedQuantity" + 1
WHERE
  "productId" = ?
  AND "warehouseId" = ?
  AND (
    "totalQuantity" - "reservedQuantity"
  ) >= 1
```

Why this works:

- PostgreSQL applies row-level locking automatically
- concurrent transactions are serialized safely
- only one request can reserve the final available unit
- overselling is prevented at the database level

This approach avoids race conditions caused by separate:
1. stock reads
2. availability checks
3. inventory updates

---

# Reservation Flow

## Reserve

1. User initiates checkout
2. Inventory is reserved temporarily
3. `reservedQuantity` increases
4. Reservation status becomes `PENDING`

## Confirm

1. Payment succeeds
2. Reservation becomes `CONFIRMED`
3. `totalQuantity` decreases permanently
4. `reservedQuantity` decreases

## Release

1. User cancels OR reservation expires
2. Reservation becomes `RELEASED`
3. `reservedQuantity` decreases
4. Stock becomes available again

---

# Expiry Handling

For simplicity, this implementation uses lazy expiration cleanup.

Expired reservations are released whenever inventory-related endpoints are accessed.

This keeps the implementation lightweight while still demonstrating the reservation lifecycle.

In a production-scale system, this could be replaced with:
- cron jobs
- background workers
- event-driven cleanup

---

# Running Locally

## 1. Clone Repository

```bash
git clone YOUR_REPOSITORY_URL
cd allo-inventory
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create `.env`:

```env
DATABASE_URL="YOUR_NEON_DATABASE_URL"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

---

## 4. Push Database Schema

```bash
npx prisma db push
```

---

## 5. Seed Database

```bash
npx tsx prisma/seed.ts
```

---

## 6. Run Development Server

```bash
npm run dev
```

---

# Deployment

The application is deployed on Vercel with Neon PostgreSQL.

Environment variables required in production:

```env
DATABASE_URL=
NEXT_PUBLIC_BASE_URL=
```

---

# Tradeoffs

This project prioritizes correctness of reservation logic and transactional consistency over advanced frontend polish.

Simplifications made:
- lazy cleanup instead of cron workers
- minimal UI
- no authentication layer
- no cart system
- no distributed caching

These tradeoffs helped focus on the core concurrency problem.

---

# Future Improvements

Potential production improvements:

- Redis-based distributed locking
- Idempotency keys
- Background reservation cleanup workers
- WebSocket inventory updates
- Multi-item cart reservations
- Inventory audit logs
- Reservation analytics
- Warehouse prioritization logic

---

# Key Learning

The primary challenge in inventory systems is not CRUD operations, but maintaining consistency under concurrency.

This project demonstrates how transactional database design can safely prevent overselling in high-concurrency checkout flows.
