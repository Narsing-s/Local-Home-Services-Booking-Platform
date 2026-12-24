# KaamSetu — Local Services Marketplace

A mobile-first marketplace for home-service professionals and Poojaris. Customers submit booking requests; admins review and approve them; operations assigns verified partners; providers manage assigned work; finance reconciles the fixed booking fee.

## Separate workspaces

| Role | Route | Main operations |
|---|---|---|
| Customer | /customer | Register/sign in, booking history, cancel eligible requests, rate completed jobs, notifications and reference tracking |
| Professional | /provider | Register, sign in, view assigned jobs, start and complete work |
| Poojari | /poojari | Request a priest for rituals, language and samagri preference |
| Poojari partner | /poojari/provider | Register as a priest and manage assigned pooja jobs |
| Admin | /admin | Review, approve/reject and manage booking requests |
| Partner verification | /admin/providers | Approve/reject professional and Poojari registrations |
| Operations | /operations | Assign verified partners and monitor job progress |
| Finance | /finance | Reconcile ₹100 booking fees |
| Service catalog | /admin/services | Add, hide/publish and delete service categories |
| Reports | /admin/reports | Booking metrics, service demand and CSV export |

## Booking and fee policy

- Every booking request starts as pending and unpaid.
- The platform booking fee remains ₹100.
- Admin approval and operations assignment are separate steps.
- Actual labour charges, priest dakshina and optional samagri costs are agreed separately with the customer.
- Finance records reconciliation only. It does not collect online payments. Mark a fee paid only after it is actually received and verified.

## Run locally

Run npm install, copy .env.example to .env.local, then run npm run dev. Open http://localhost:3000.

## Supabase setup (required for shared multi-user workflows)

1. Create a free Supabase project.
2. Copy the Project URL and anon/public key into .env.local as NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
3. Run the complete SQL in supabase/schema.sql in the Supabase SQL Editor. It adds partner profiles, signup trigger, role-aware row-level security, assignment fields and the provider job transition RPC. The appended customer/catalog section adds account-linked bookings, customer cancellation/reviews, notifications and admin-managed service categories.
4. Create an admin user in Supabase Authentication (email/password).
5. Copy that user's UUID and insert it into public.admin_users: insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
6. Add the same two environment variables to Vercel and redeploy.
7. Professionals and Poojaris register with email/password and wait for admin verification. Admins approve them in /admin/providers.
8. Admins assign jobs from /operations. Verified partners see only their own assignments and can move jobs from assigned to in progress to completed.
9. Customers can register/sign in at /customer. Bookings created while signed in are linked to their account; older guest bookings remain available through the reference + phone tracker.
10. Manage active service categories at /admin/services and download booking reports at /admin/reports.

Review the schema against any custom policies already present in your Supabase project before running it.

## Demo mode

Without Supabase environment variables, customer requests are stored in the current browser's local storage. The legacy demo admin is available at /admin with password admin123. Demo mode is not shared across devices and does not support real partner registration, verification, assignment or multi-user finance operations. Never use demo mode as production authentication.

## Security and production readiness

- Public visitors can insert pending, unpaid booking requests only.
- Guest customer tracking requires both booking reference and phone and returns minimal booking fields, not the full address. Signed-in customers can only read bookings linked to their auth user ID.
- Customer cancellation and reviews are performed through ownership-checking database functions. Notifications are scoped to the receiving user.
- Only user IDs listed in admin_users can read/manage all bookings or partner profiles.
- Partner signup creates a pending profile through a database trigger. Partners cannot self-approve.
- Providers can view only their own assigned jobs. The database RPC validates ownership and allowed status transitions.
- Never expose a Supabase service-role key in browser environment variables.
- Online payment gateway, OTP SMS, push notifications, file uploads, maps/geocoding and automated availability conflict detection are not configured yet. In-app booking notifications are stored and displayed in the customer portal. They require separate credentials/services and end-to-end verification.

## Deploy to Vercel

Import this GitHub repository into Vercel. Framework preset: Next.js. Add the two Supabase public environment variables, deploy, and complete the SQL/admin setup before inviting real customers or partners.
