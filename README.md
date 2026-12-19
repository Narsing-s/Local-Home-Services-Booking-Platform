# KaamSetu — Local Home Services Booking Platform

A mobile-first booking portal for local painters, plumbers, masons, electricians and other home-service professionals.

## Features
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
3. Run the SQL in `supabase/schema.sql` in Supabase SQL Editor.
4. Create an admin user in Supabase Authentication (email/password).
5. Copy that user's UUID and insert it into `public.admin_users` using the final SQL comment in the schema.
6. Add the same two environment variables to the Vercel project and redeploy.

## Demo mode
Without Supabase environment variables, customer requests are saved in the current browser's local storage. Open `/admin` and use demo password `admin123`. This mode is for preview only: customer and admin must use the same browser/device, and data is not shared between devices.

## Booking fee and payment
The app records a ₹100 fee per approved booking and allows an admin to mark it paid, unpaid or waived. It does **not** collect money online yet. A payment gateway (for example, Razorpay) must be configured with server-side order creation and payment verification before online collection is enabled. Never mark a booking paid based only on a browser-side action.

## Deploy to Vercel
Import this GitHub repository into Vercel. Framework preset: Next.js. Add Supabase environment variables if using shared production data, then deploy.

## Security notes
- Public visitors can submit booking requests but cannot query or update booking records under the supplied RLS policies.
- Only user IDs explicitly inserted into `admin_users` can view/update requests.
- Do not expose a Supabase service-role key in browser environment variables.
