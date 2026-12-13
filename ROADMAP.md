# Student Market — Lego Roadmap

A lightweight, step-by-step build plan combining the core ideas from `community_marketplace_project_plan.md` with incremental code delivery.

**Stack**
- **Frontend:** Vanilla HTML, CSS, JavaScript (`public/`)
- **Backend:** Node.js + Express REST API (`server.js`, `src/`)

---

## Bricks (Build One Step at a Time)

### Brick 1 — Project Skeleton & Mock Listings Feed *(Done)*
- Express server serving static frontend files and JSON REST API
- SQLite database (`data/student_market.db` via `node:sqlite`) seeded from mock listings
- Endpoints: `GET /api/health`, `GET /api/listings`
- Home page displaying student marketplace listings

### Brick 2 — Product Discovery (Search, Filter & Listing Details) *(Done)*
- Filter by category / condition / status and search by keyword via SQLite query params
- Distinct filter options endpoint (`GET /api/listings/filters`)
- View single listing details (`GET /api/listings/:id`) in a detail modal

### Brick 3 — Create & Manage Listings *(Done)*
- Post a new item (`POST /api/listings`), edit/mark status (`PATCH /api/listings/:id`), delete (`DELETE /api/listings/:id`)
- Persist new and updated listings in SQLite

### Brick 4 — Student Accounts & Profiles *(Done)*
- Register / login and attach seller identity to listings
- View seller profile & their active listings

### Brick 5 — Buyer-to-Seller Communication & Listing Status *(Done)*
- Express interest / inquiry messages between buyer and seller
- Listing status flow: `Available` → `Reserved` → `Sold`

### Brick 6 — Trust, Reporting & Polish *(Done)*
- Report inappropriate listings, basic moderation actions, validation, and responsive polish
- First account (or `ADMIN_EMAIL`) becomes a moderator with a reports queue; admins can dismiss reports or remove listings
