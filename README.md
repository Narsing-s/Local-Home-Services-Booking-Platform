# KaamSetu — Local Home Services Booking Platform

A mobile-first booking portal for local painters, plumbers, masons, electricians and other home-service professionals.

## Features
- Dedicated customer portal at `/customer` for account registration, linked bookings, cancellation and post-completion ratings.
- Dedicated professional portal at `/provider` for applications, profile/availability management and assigned-job progress.
- Separate admin panels at `/admin/providers`, `/admin/services` and `/admin/reports` for verification, job assignment, catalog management and CSV reporting.
- Admin-managed service categories are loaded dynamically on the public booking page.
- Supabase role-aware access policies, provider verification states, booking event history and customer notifications table.
- Customer booking form with service, work type, description, area, full address, preferred date/time and optional photo URL.
- Admin dashboard with request review, approval/rejection, worker assignment, notes and job status.
- ₹100 fixed booking-fee tracking. Actual labour/work cost is discussed and agreed at the customer's site.
- Booking lookup using both the booking reference and the matching mobile number.
- Supabase-backed shared records when configured; browser-local demo mode otherwise.
- Responsive Next.js interface.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

## Supabase setup (required for real multi-user production data)
1. Create a free Supabase project.
2. In Project Settings → API, copy the Project URL and anon/public key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Run the complete SQL in `supabase/schema.sql` in Supabase SQL Editor. The script is designed to be rerunnable and adds the marketplace tables/columns without deleting existing booking records.
4. Create an admin user in Supabase Authentication (email/password).
5. Copy that user's UUID and insert it into `public.admin_users` using the final SQL comment in the schema.
6. Add the same two environment variables to the Vercel project and redeploy.
7. In Supabase Authentication, enable email/password sign-in and configure the email confirmation settings you want. Customer and professional accounts use Supabase Auth; professional applications are created as `pending` and must be verified at `/admin/providers`.
8. Admin pages: `/admin` (bookings), `/admin/providers` (verify/assign), `/admin/services` (catalog), and `/admin/reports` (metrics/CSV). Customer and professional pages: `/customer` and `/provider`.

## Demo mode

The local-storage demo mode continues to support public booking submission and the original demo admin. Multi-user customer/provider accounts, provider assignment, catalog management and reports require Supabase; demo mode does not simulate cross-device authentication or verification.
Without Supabase environment variables, customer requests are saved in the current browser's local storage. Open `/admin` and use demo password `admin123`. This mode is for preview only: customer and admin must use the same browser/device, and data is not shared between devices.

## Booking fee and payment
The app records a ₹100 fee per approved booking and allows an admin to mark it paid, unpaid or waived. It does **not** collect money online yet. A payment gateway (for example, Razorpay) must be configured with server-side order creation and payment verification before online collection is enabled. Never mark a booking paid based only on a browser-side action.

## Deploy to Vercel
Import this GitHub repository into Vercel. Framework preset: Next.js. Add Supabase environment variables if using shared production data, then deploy.

## Security notes
- Public visitors can submit booking requests but cannot query or update booking records under the supplied RLS policies.
- Only user IDs explicitly inserted into `admin_users` can view/update requests.
- Do not expose a Supabase service-role key in browser environment variables.
