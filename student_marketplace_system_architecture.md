# System Architecture: Student Marketplace Platform

## 1. Executive Summary & Overview
The **Student Marketplace** is a peer-to-peer (P2P) e-commerce platform tailored specifically for university communities. It enables verified students to buy, sell, and trade secondhand items (textbooks, dorm furniture, electronics, apparel) safely within their campus network.

### Core Objectives
* **Trust & Safety:** Restrict access to verified university students (e.g., via `.edu` or institutional email verification) to foster a high-trust local community.
* **Discoverability:** Provide fast, intuitive search and filtering by category, price, condition, and campus location.
* **Seamless Communication:** Enable direct, real-time or asynchronous messaging between buyers and sellers without exposing personal phone numbers initially.

---

## 2. System Requirements

### 2.1 Functional Requirements
1. **User Authentication & Profiles:**
   * Sign up and log in using university email addresses (OTP or verification link).
   * Public seller profiles displaying ratings, active/sold listings, graduation year, and verified campus badge.
2. **Product Listings & Media Management:**
   * Create, edit, mark as sold, and delete product listings.
   * Upload multiple high-resolution product images per listing with automatic compression and thumbnail generation.
3. **Search & Filtering:**
   * Full-text search across product titles and descriptions.
   * Multi-faceted filtering (Category, Price Range, Condition, Campus/Dorm proximity, Availability).
   * Sorting (Newest, Price: Low to High, Price: High to Low).
4. **Contact Seller (Messaging System):**
   * In-app chat threads tied to specific product listings.
   * Push/email notifications for new messages.

### 2.2 Non-Functional Requirements
* **Scalability:** Support multi-tenant expansion across multiple universities while isolating campus feeds by default.
* **Performance:** Search queries should return results in `< 200ms`; images served globally via CDN.
* **Availability:** 99.9% uptime during peak academic periods (start and end of semesters).
* **Security:** Encrypted data in transit (TLS) and at rest; strict access control on user data and media uploads.

---

## 3. High-Level Architecture

The system follows a **Modular Monolith** (easily separable into microservices as traffic scales) backed by managed cloud services for storage, search, and caching.

```mermaid
graph TD
    subgraph Client Layer
        Web[Web App - Next.js / React]
        Mobile[Mobile App - React Native / Flutter]
    end

    subgraph Edge & Delivery
        CDN[Cloudflare / AWS CloudFront CDN]
        LB[API Gateway / Load Balancer]
    end

    subgraph Application Layer
        API[Core Backend API - Node.js / Go / Python]
        WS[WebSocket / Real-Time Chat Service]
        Worker[Background Worker - Image Processing & Emails]
    end

    subgraph Data & Storage Layer
        DB[(Primary DB - PostgreSQL)]
        Cache[(In-Memory Cache - Redis)]
        Search[(Search Engine - Meilisearch / Elasticsearch)]
        S3[(Object Storage - AWS S3 / Cloudflare R2)]
    end

    Web & Mobile --> CDN
    Web & Mobile --> LB
    CDN --> S3
    LB --> API
    LB --> WS

    API --> DB
    API --> Cache
    API --> Search
    API -->|Pre-signed URLs| S3
    API -->|Enqueue Jobs| Worker

    WS --> Cache
    WS --> DB
    Worker --> S3
    Worker --> Search
```

---

## 4. Recommended Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend (Web)** | Next.js (React) + Tailwind CSS | Server-Side Rendering (SSR) for fast initial load, SEO, and responsive UI. |
| **Frontend (Mobile)** | React Native (Expo) | Shared business logic with web; native camera integration for quick listing uploads. |
| **Backend API** | Node.js (NestJS / Express) or Go | High concurrency for I/O-bound tasks and seamless WebSocket support. |
| **Primary Database** | PostgreSQL | Strong relational integrity for users, listings, transactions, and messages. |
| **Search Engine** | Meilisearch or Typesense | Lightweight, typo-tolerant, sub-50ms faceted search ideal for marketplaces. |
| **Caching & Pub/Sub** | Redis | Session caching, rate limiting, and Pub/Sub message broker for real-time chat. |
| **Object Storage** | AWS S3 or Cloudflare R2 | Cost-effective, scalable storage for product images paired with a CDN. |

---

## 5. Database Schema Design

A relational schema in PostgreSQL ensures data consistency across campuses, users, listings, and conversations.

```mermaid
erDiagram
    UNIVERSITIES ||--o{ USERS : "belongs to"
    UNIVERSITIES ||--o{ LISTINGS : "scoped to"
    USERS ||--o{ LISTINGS : "creates"
    USERS ||--o{ CONVERSATIONS : "participates in"
    LISTINGS ||--o{ LISTING_IMAGES : "has"
    LISTINGS ||--o{ CONVERSATIONS : "subject of"
    CONVERSATIONS ||--o{ MESSAGES : "contains"

    UNIVERSITIES {
        uuid id PK
        string name
        string domain "e.g., stanford.edu"
        string city
        string state
    }

    USERS {
        uuid id PK
        uuid university_id FK
        string email UK
        string full_name
        string avatar_url
        string bio
        int grad_year
        boolean is_verified
        timestamp created_at
    }

    LISTINGS {
        uuid id PK
        uuid seller_id FK
        uuid university_id FK
        string title
        text description
        decimal price
        string category "Textbooks, Furniture, Electronics..."
        string condition "New, Like New, Good, Fair"
        string status "ACTIVE, RESERVED, SOLD, DELETED"
        string pickup_location "e.g., Main Library, North Dorms"
        timestamp created_at
        timestamp updated_at
    }

    LISTING_IMAGES {
        uuid id PK
        uuid listing_id FK
        string image_url
        string thumbnail_url
        int display_order
    }

    CONVERSATIONS {
        uuid id PK
        uuid listing_id FK
        uuid buyer_id FK
        uuid seller_id FK
        timestamp last_message_at
    }

    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text content
        boolean is_read
        timestamp created_at
    }
```

---

## 6. Core System Workflows

### 6.1 University Verification Flow
1. User registers with their institutional email (e.g., `jane.doe@university.edu`).
2. Backend validates the domain against the `UNIVERSITIES` allowlist table.
3. System generates a time-limited verification token/OTP and sends it via an email provider (e.g., AWS SES / Resend).
4. Upon verification, `is_verified` is set to `true`, issuing a JWT containing `user_id` and `university_id`.

### 6.2 Product Image Upload Flow (Pre-Signed URLs)
To avoid bottlenecking the backend API with heavy binary uploads:
1. Client requests upload permission from `POST /api/v1/uploads/presigned-url`.
2. Backend authenticates the user and generates short-lived S3/R2 Pre-Signed `PUT` URLs.
3. Client uploads compressed images directly to Object Storage.
4. Client submits the listing metadata along with the resulting object keys to `POST /api/v1/listings`.
5. Background worker asynchronously generates WebP thumbnails and runs automated NSFW/content moderation checks.

### 6.3 Search & Filtering Architecture
1. Whenever a listing is created, updated, or marked as `SOLD`, an event pushes the document to **Meilisearch/Typesense**.
2. Search queries include a mandatory filter for `university_id` (so students only see items on their campus) and `status = ACTIVE`.
3. Facets (`category`, `condition`, `price`) are pre-computed by the search engine to dynamically update filter counts on the UI.

### 6.4 Contact Seller (Messaging)
1. Buyer clicks **"Contact Seller"** on a listing page.
2. Client calls `POST /api/v1/conversations` with `listing_id`. If a thread already exists between the buyer and seller for that item, it returns the existing `conversation_id`.
3. Messages are sent via WebSocket (for instant delivery when both users are online) and persisted to PostgreSQL.
4. If the recipient is offline, a background worker triggers an email or mobile push notification.

---

## 7. API Endpoints Specification (RESTful)

### Authentication & Profiles
* `POST /api/v1/auth/register` — Register with university email
* `POST /api/v1/auth/verify` — Verify email token
* `GET /api/v1/users/:id` — Retrieve public seller profile & active listings
* `PATCH /api/v1/users/me` — Update own profile details

### Product Listings
* `GET /api/v1/listings` — Search and filter listings (`?q=desk&category=furniture&max_price=100&sort=newest`)
* `POST /api/v1/listings` — Create a new listing
* `GET /api/v1/listings/:id` — Get full listing details, images, and seller summary
* `PATCH /api/v1/listings/:id` — Update listing details or status (`ACTIVE` -> `SOLD`)
* `DELETE /api/v1/listings/:id` — Soft-delete listing

### Media & Messaging
* `POST /api/v1/uploads/presigned-url` — Obtain secure upload URLs for images
* `GET /api/v1/conversations` — List all active buyer/seller threads for current user
* `POST /api/v1/conversations` — Start or retrieve a conversation for a listing
* `GET /api/v1/conversations/:id/messages` — Paginated message history
* `POST /api/v1/conversations/:id/messages` — Send a message (fallback if WebSocket disconnects)

---

## 8. Security, Trust & Safety

* **Campus Isolation:** Row-level authorization checks ensure users can only interact with listings within their verified `university_id`.
* **Image Moderation:** Automated image scanning (e.g., AWS Rekognition or Cloudflare AI) blocks prohibited items (weapons, drugs, explicit content) upon upload.
* **Rate Limiting:** Redis-backed rate limiting prevents spam messaging and automated scraping of student profiles.
* **Safe Meetup Prompts:** UI nudges within chat threads recommend meeting in designated campus safe zones (e.g., student union, campus police lobby) and inspecting items before payment.

---

## 9. Scalability Roadmap

1. **Phase 1 (MVP - Single Campus):** Modular monolith backend, PostgreSQL full-text search (`tsvector`), S3 + CDN for images, polling or basic WebSockets for chat.
2. **Phase 2 (Multi-Campus Expansion):** Introduce Meilisearch/Typesense for dedicated search, Redis caching for hot campus feeds, and background job queues (BullMQ) for image optimization.
3. **Phase 3 (High Scale):** Extract the real-time Messaging Service into a standalone microservice, add read replicas for PostgreSQL, and introduce escrow/in-app payments (Stripe Connect) if moving beyond cash/Venmo meetups.