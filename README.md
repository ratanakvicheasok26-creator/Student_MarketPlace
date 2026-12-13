# Student Market

A campus buy-and-sell marketplace built step by step — vanilla HTML/CSS/JS on the frontend, Node.js + Express + SQLite on the backend.

## Requirements

- Node.js 22+ (uses the built-in `node:sqlite` module; the experimental warning is expected)

## Run

```bash
npm install
npm start          # http://localhost:3000
npm run dev        # auto-restart on changes
```

Optional environment variables:

| Variable     | Default                     | Purpose                              |
| ------------ | --------------------------- | ------------------------------------ |
| `PORT`       | `3000`                      | HTTP port                            |
| `DB_PATH`    | `data/student_market.db`    | SQLite database file                 |
| `ADMIN_EMAIL`| *(none)*                    | Promote this email to moderator      |

## Test

```bash
npm test
```

Tests run against an in-memory SQLite database.

## Features

- Browse, search, and filter listings (category, condition, status)
- Post, edit, update status, and delete your own listings
- Accounts with hashed passwords and cookie-based sessions
- Buyer ↔ seller inquiry threads (inbox, replies, unread counts)
- Listing lifecycle: `Available` → `Reserved` → `Sold`
- Report listings and a moderator queue to dismiss reports or remove listings

## Moderation

The **first account registered on a fresh database becomes an `admin`** (a moderator), so the reports queue is usable out of the box. Alternatively, set `ADMIN_EMAIL` to a specific address before starting the server and that account will be created as an admin.

Admins see a **Reports** button in the header. They can review open reports, dismiss them, or remove the reported listing. Admins can also manage any listing.

## API overview

| Method | Path                             | Notes                                  |
| ------ | -------------------------------- | -------------------------------------- |
| GET    | `/api/health`                    | Service status                         |
| GET    | `/api/listings`                  | `?q=&category=&condition=&status=`     |
| GET    | `/api/listings/filters`          | Distinct filter options                |
| GET    | `/api/listings/:id`              | Single listing                         |
| POST   | `/api/listings`                  | Auth required                          |
| PATCH  | `/api/listings/:id`              | Owner/admin; enforces status flow      |
| DELETE | `/api/listings/:id`              | Owner/admin                            |
| POST   | `/api/listings/:id/inquiries`    | Express interest (auth)                |
| POST   | `/api/listings/:id/reports`      | Report a listing (auth)                |
| POST   | `/api/auth/register` `login` `logout` | Account + session                 |
| GET    | `/api/auth/me`                   | Current user or `null`                 |
| GET    | `/api/users/:id`                 | Public profile + active listings       |
| GET    | `/api/inquiries` `/:id`          | Inbox / thread (auth, participants)    |
| GET    | `/api/inquiries/count`           | Inbox badge count                      |
| POST   | `/api/inquiries/:id/messages`    | Reply (auth, participants)             |
| GET    | `/api/reports`                   | Admin moderation queue                 |
| PATCH  | `/api/reports/:id`               | Admin resolve/dismiss                  |
