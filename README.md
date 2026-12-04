# The Rajbari Kolkata — Hotel Booking Website

A React + Vite website concept for an Indian hotel in Kolkata. The visual direction takes cues from Bengali hospitality and Kolkata's heritage character: warm ivory, deep charcoal, muted brass, natural textures, Playfair Display headings and readable Lato body text.

> **Demo identity:** The Rajbari Kolkata, its room categories, rates, contact details, photos and testimonials are sample content for a client demonstration. Confirm the real hotel's name, address, inventory, rates, policies, GST treatment and contact details before launch.

## Stack
- React 18 + Vite (JavaScript)
- Tailwind CSS
- React Router DOM
- Framer Motion
- Lucide React
- Supabase Auth + PostgreSQL (optional)
- React Hook Form + React Hot Toast

## Run locally
Requirements: Node.js 18.18+ (Node 20+ recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Demo mode
The site works without Supabase credentials:
- Sample Kolkata hotel room categories and guest reviews are bundled in the app.
- Demo reservations and contact enquiries are stored in this browser's `localStorage` only.
- Demo reservations check for overlapping confirmed dates for the same room category.
- Demo admin can be opened from **Sign in → Enter demo admin panel**.
- Demo admin can manage room categories and prices, reservations, gallery entries, testimonials and offers; these changes are local to this browser.
- Newsletter signups are stored locally in demo mode.
- A demo reservation is not sent to a hotel, does not reserve real inventory and does not take payment.

## Supabase setup
1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and anon/public key.
3. Copy `.env.example` to `.env.local` and set:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
4. Restart Vite after changing environment variables.
5. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor. It creates profiles, rooms, bookings, contact messages, testimonials, gallery, offers and newsletter subscriber tables.
6. Enable Email authentication under **Authentication → Providers** and configure the site's allowed redirect URLs.
7. Register a user. To grant administrator access, update that user's profile using a trusted project-owner account in SQL Editor:

   ```sql
   update public.profiles set role = 'admin' where id = 'AUTH_USER_UUID';
   ```

8. The seeded room slugs must match the room IDs used by the booking UI: `heritage-deluxe`, `bengal-courtyard-suite`, `rajbari-grand-suite`.

**Security:** Only the Supabase anon/public key belongs in frontend environment variables. Never add a service-role key to a `VITE_` variable or browser code. The admin role is controlled in the database and must never be assigned by a public signup form.

## Booking notes
- Live booking requires a signed-in Supabase user.
- The SQL `create_room_booking` function locks the selected room row and checks per-day overlapping confirmed room counts before inserting a booking. The booking form supports multiple rooms and calculates the INR total.
- The demo booking implementation is browser-local and cannot coordinate availability between different browsers or devices.
- Payment collection, transactional email/SMS, refund workflows, GST invoice generation, audit logs, production cancellation rules and property-management-system integrations are not included.

## Routes
`/`, `/about`, `/rooms`, `/rooms/:id`, `/booking`, `/gallery`, `/restaurant`, `/facilities`, `/contact`, `/login`, `/register`, `/dashboard`, `/admin`, `/404`.

## Production build
```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

## Vercel deployment
1. Push the project to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables if using Supabase.
5. Deploy. `vercel.json` is configured for SPA route rewrites.
6. Add the deployed domain to Supabase Authentication URL configuration and redirect URLs.

## Before a real hotel launch
Replace all sample identity details, imagery, room inventory, rates, availability, phone/email, address, testimonials, offers, policies and tax rules. Complete production admin CRUD and customer/content management, connect payment and messaging providers, and test RLS with separate guest/admin accounts. This repository is a client-demo foundation, not a live hotel reservation system until those steps are completed.
