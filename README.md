# KaamSetu — Local Services Marketplace

A mobile-first marketplace for home-service professionals and Poojaris. Customers submit booking requests; admins review and approve them; operations assigns verified partners; providers manage assigned work; finance reconciles the fixed booking fee.

feat/advanced-marketplace-portals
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
=======
## Separate workspaces

| Role | Route | Main operations |
|---|---|---|
| Customer | /customer | Track a booking with reference + registered phone |
| Professional | /provider | Register, sign in, view assigned jobs, start and complete work |
| Poojari | /poojari | Request a priest for rituals, language and samagri preference |
| Poojari partner | /poojari/provider | Register as a priest and manage assigned pooja jobs |
| Admin | /admin | Review, approve/reject and manage booking requests |
| Partner verification | /admin/providers | Approve/reject professional and Poojari registrations |
| Operations | /operations | Assign verified partners and monitor job progress |
| Finance | /finance | Reconcile ₹100 booking fees |

## Booking and fee policy

- Every booking request starts as pending and unpaid.
- The platform booking fee remains ₹100.
- Admin approval and operations assignment are separate steps.
- Actual labour charges, priest dakshina and optional samagri costs are agreed separately with the customer.
- Finance records reconciliation only. It does not collect online payments. Mark a fee paid only after it is actually received and verified.
main

## Run locally

Run npm install, copy .env.example to .env.local, then run npm run dev. Open http://localhost:3000.

## Supabase setup (required for shared multi-user workflows)

1. Create a free Supabase project.
feat/advanced-marketplace-portals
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
=======
2. Copy the Project URL and anon/public key into .env.local as NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
3. Run the complete SQL in supabase/schema.sql in the Supabase SQL Editor. It adds partner profiles, signup trigger, role-aware row-level security, assignment fields and the provider job transition RPC.
4. Create an admin user in Supabase Authentication (email/password).
5. Copy that user's UUID and insert it into public.admin_users: insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
6. Add the same two environment variables to Vercel and redeploy.
7. Professionals and Poojaris register with email/password and wait for admin verification. Admins approve them in /admin/providers.
8. Admins assign jobs from /operations. Verified partners see only their own assignments and can move jobs from assigned to in progress to completed.

Review the schema against any custom policies already present in your Supabase project before running it.

## Demo mode
main

Without Supabase environment variables, customer requests are stored in the current browser's local storage. The legacy demo admin is available at /admin with password admin123. Demo mode is not shared across devices and does not support real partner registration, verification, assignment or multi-user finance operations. Never use demo mode as production authentication.

## Security and production readiness

- Public visitors can insert pending, unpaid booking requests only.
- Customer tracking requires both booking reference and phone and returns minimal booking fields, not the full address.
- Only user IDs listed in admin_users can read/manage all bookings or partner profiles.
- Partner signup creates a pending profile through a database trigger. Partners cannot self-approve.
- Providers can view only their own assigned jobs. The database RPC validates ownership and allowed status transitions.
- Never expose a Supabase service-role key in browser environment variables.
- Online payment gateway, OTP SMS, push notifications, file uploads, maps/geocoding and automated availability conflict detection are not configured yet. They require separate credentials/services and end-to-end verification.

## Deploy to Vercel

Import this GitHub repository into Vercel. Framework preset: Next.js. Add the two Supabase public environment variables, deploy, and complete the SQL/admin setup before inviting real customers or partners.
