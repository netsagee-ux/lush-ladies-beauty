# Lush Ladies Beauty

A Next.js App Router website for Claire Kelly’s beauty studio in Hawkwood, East Kilbride. All times are displayed in Europe/London.

## Run

Use Node 22 or later. Run npm ci and npm run dev for development. Run npm run build and npm start for a production build.

## Appointments and studio access

Connect a private Vercel Blob store to the project, set the studio email and a unique strong password in the server environment, and redeploy. The example environment file contains names only. Customer sign-up cannot grant administrator access. The sample at /dashboard/preview is independent of customer records and never writes to the production diary.

In /dashboard set a treatment’s price and duration, then release the first available appointment. Allow for existing bookings, breaks and holidays when selecting a time. The website shows only the released slots. Private storage uses conditional writes and retries a booking against the latest diary to avoid double booking.

Customers can manage their own bookings in /account. Gift vouchers are requested directly with Claire and issued or redeemed in the studio after payment. Client reviews are collected after completed visits and can be published in the dashboard.

## Media and content

Gallery entries carry the Facebook source, delivered pixel dimensions and a SHA-256 checksum. Open a photo and choose View full size for the unchanged file. The video loads from Facebook when a visitor plays it. Published opening hours are for enquiries and do not generate appointment slots.
