# Tara Sweets — Full-Stack Sweet Shop

## Overview

A production-ready full-stack web application for **Tara Sweets**, an authentic Indian sweet shop (mithai shop). Customers can browse sweets, place orders, and receive email/SMS confirmations. Admins manage orders and inventory from a protected dashboard.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/tara-sweets)
- **Backend**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (via Orval codegen)
- **API codegen**: Orval (from OpenAPI spec)
- **Email**: Nodemailer + Gmail SMTP
- **SMS**: Twilio
- **Image upload**: Cloudinary (multer + cloudinary v2)
- **Auth**: JWT (bcryptjs)

## Key Features

### Customer-facing
- Homepage with hero, featured sweets, and story section
- Menu page with search and category filter
- Shopping cart (localStorage-persisted)
- Checkout with name, phone, address
- Order success page with order ID
- Order status tracker
- Contact form with auto-reply

### Admin Panel
- `/admin/login` — JWT login
- `/admin` — Dashboard with stats
- `/admin/orders` — Order management (update status)
- `/admin/sweets` — Product management (add, edit, delete, image upload)

## Admin Credentials
- Email: itsshabana.hamid@gmail.com
- Password: TARADMIN@786

## Environment Secrets Required
- `DATABASE_URL` — PostgreSQL (Replit-managed)
- `JWT_SECRET` — JWT signing key
- `EMAIL_USER` — Gmail address (tarasweets1993@gmail.com)
- `EMAIL_PASS` — Gmail App Password
- `TWILIO_SID` — Twilio Account SID
- `TWILIO_AUTH_TOKEN` — Twilio Auth Token
- `TWILIO_PHONE_NUMBER` — Twilio sender phone
- `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name
- `CLOUDINARY_API_KEY` — Cloudinary API key
- `CLOUDINARY_API_SECRET` — Cloudinary API secret

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/tara-sweets run dev` — run frontend locally

## Project Structure

```
artifacts/
  api-server/      # Express backend
    src/
      routes/      # sweets, orders, admin, contact, upload
      lib/         # auth, email, sms, cloudinary, seed
  tara-sweets/     # React frontend
    src/
      pages/       # Home, Menu, Cart, Checkout, etc.
      components/  # Reusable UI + admin components

lib/
  api-spec/openapi.yaml  # Single source of truth for API
  api-client-react/      # Generated React Query hooks
  api-zod/               # Generated Zod validation schemas
  db/                    # Drizzle ORM schema (sweets, orders, admins)
```
