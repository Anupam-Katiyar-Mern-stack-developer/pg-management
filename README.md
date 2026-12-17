# StayFlow — PG & Hostel Management SaaS

A full-stack multi-role PG & Hostel management platform built with **React**, **TypeScript**, **Node.js/Express**, and **PostgreSQL**. Supports real-time vacant-only room listings, visit lead tracking, tenant profile/KYC management, and support tickets.

## Key Features

- **Public Discovery**
  - Dynamic hero banner, live stats, and city-wise grouping powered by site settings & backend data.
  - Vacant-only hostel listings (`is_available = TRUE` and `occupied_beds < total_beds`) — full hostels stay hidden.
  - Query-parameterized & paginated search (keyword, city, PG type, sharing, budget range, amenities, sorting).
  - Hostel details page (`/pg/:id`) with image gallery, room breakdown, house rules, and direct visit inquiry form.
- **Auth & Security**
  - Role-based authentication for `SUPER_ADMIN`, `ADMIN` (PG Admin), and `TENANT`.
  - Universal 3-step Forgot Password flow (**Email → Hashed 6-Digit OTP → Reset Token → New Password**) with expiry and attempt limits.
- **Tenant Portal**
  - Profile & settings page to edit contact info, change password, and view/upload KYC ID proofs via ImageKit.
  - Navigation layout with profile dropdown popup, invoices (rent & electricity), and support ticket routes.
- **PG Admin Portal**
  - **Visit Leads (`/admin/leads`)**: View inquiries scoped strictly to owned PGs, filter/search, call/WhatsApp visitors, update status (`PENDING`, `CONTACTED`, `VISITED`, `CONVERTED`, `CLOSED`), or delete leads.
  - **Support Tickets (`/admin/tickets`)**: View tenant issues by status/priority/property and update status (`PENDING`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`) with admin replies.
- **Dynamic Branding**
  - Site name, tagline, hero banner, SEO meta tags, and featured cities managed dynamically via `SiteSettingsContext`.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, React Router, Lucide React |
| **Backend** | Node.js, Express, TypeScript (ESM), `bcryptjs`, Multer |
| **Database** | PostgreSQL (`pg`) |
| **Integrations** | ImageKit (file/KYC uploads), Nodemailer / SMTP (OTP emails) |

## Architecture

- **Backend (3-Layer Pattern):** `types/` → `services/` → `controllers/` → `routes/` (strictly role-guarded via `verifyToken` & `authorizeRoles`).
- **Frontend:** `types/` → `services/` → `store/slices/` (Redux Toolkit async thunks) → `pages/` & reusable `components/`.

## Core API Endpoints

| Module | Method & Route | Access |
| --- | --- | --- |
| **Forgot Password** | `POST /api/auth/forgot-password/{send-otp, verify-otp, reset-password}` | Public |
| **Public Hostels** | `GET /api/public/hostels`, `GET /api/public/hostels/:hostelId` | Public |
| **Visit Inquiry** | `POST /api/public/hostels/:hostelId/visit-request` | Public |
| **Search & Pagination** | `GET /api/public/search?q=&city=&pgType=&sharingType=&minBudget=&maxBudget=&amenities=&sortBy=&page=&limit=` | Public |
| **Tenant Profile** | `GET/PATCH /api/tenant/profile`, `PATCH /change-password`, `PATCH /document` | `TENANT` |
| **Admin Leads** | `GET /api/admin/leads`, `PATCH/DELETE /api/admin/leads/:leadId` | `ADMIN` |
| **Admin Tickets** | `GET /api/admin/tickets`, `PATCH /api/admin/tickets/:ticketId` | `ADMIN` |

## Quick Start

```bash
# 1. Clone repo
git clone <your-repo-url>
cd stayflow

# 2. Backend setup
cd backend
npm install
# Configure .env (PostgreSQL URL, JWT secret, SMTP_USER, SMTP_FROM, ImageKit keys)
npm run dev

# 3. Frontend setup (new terminal)
cd ../frontend
npm install
# Configure .env with your backend API base URL
npm run dev
```

## Notes

- Ensure database tables (`users`, `pg_properties`, `pg_rooms`, `tenant_profiles`, `pg_visit_requests`, `password_reset_otps`, and your support tickets table) are created before starting the server.
