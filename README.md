# Lush Ladies Beauty

A Next.js App Router website for Claire Kelly’s beauty studio in Hawkwood, East Kilbride. All times are displayed in Europe/London.

## Run

Use Node 22 or later. Run npm ci and npm run dev for development. Run npm run build and npm start for a production build.

## Appointments and studio access

Connect a private Vercel Blob store and deploy. Visit /dashboard to initialise studio/owner-setup.json inside that private store. The project owner can download the file in Vercel, enter its one-time setupCode in /dashboard and choose the studio email and password. The server consumes the code when it creates the owner account. Alternatively set the studio-only credentials in hosting secrets before first use. The example environment file contains names only. Customer sign-up cannot grant administrator access. The sample at /dashboard/preview is independent of customer records and never writes to the production diary.

In /dashboard set a treatment’s price and duration, then release the first available appointment. Allow for existing bookings, breaks and holidays when selecting a time. Released slots are retained for the advanced diary. Private storage uses conditional writes and retries a booking against the latest diary to avoid double booking.

Public bookings use WhatsApp. The /account page previews customer sign-in and appointment management for the second update. Gift vouchers can be arranged on WhatsApp and issued after payment from the studio dashboard. Use Prepare voucher email to open a draft containing the redeemable code. Client reviews are collected after completed visits and can be published in the dashboard.

## Media and content

Gallery entries carry the Facebook source, delivered pixel dimensions and a SHA-256 checksum. Open a photo and choose View full size for the unchanged file. The video loads from Facebook when a visitor plays it. Published opening hours are for enquiries and do not generate appointment slots.

## Checkout and notifications

Set PAYMENT_ENCRYPTION_KEY to a cryptographically random 32-byte base64 key, kept in hosting secrets and backed up privately. Configure CRON_SECRET for the daily reminder job. Rotating the encryption key requires re-encrypting saved credentials first. In the private studio dashboard open Payments and connect Stripe or SumUp. The sample dashboard cannot accept credentials. Processor keys are encrypted using AES-256-GCM before writing to private storage and are never returned to the browser. Payment input fields are hosted by the chosen processor. Each appointment is tied to one provider once checkout starts. Stripe webhooks validate signatures. SumUp callbacks trigger a fresh checkout read from the merchant API. Both verify the currency and amount before recording payment.

Members can update their profile, see upcoming and past appointments, enable browser push alerts, and opt in to new offers. Notifications remain available in their account without device permissions. Offer prices are calculated on the server. The reminder job runs daily at 08:00 UTC; clients can also download appointments with a calendar reminder.


## Digital gift vouchers

The gift form supports LVL lash lifts and pound-value credit with email delivery. Enable Live Stripe in the private Payments dashboard, subscribe the existing /api/payment/webhook endpoint to checkout.session.completed, and set RESEND_API_KEY and VOUCHER_FROM_EMAIL for a verified sender. Set the confirmed LVL lash lift price in Treatments to enable its fixed-price checkout. If these settings are missing, the guest sees the assisted WhatsApp order flow. No customer account is needed.

Paid orders use Stripe Checkout, issue one redeemable code per verified payment and email the code to the nominated address. The payment webhook retries a failed delivery and the buyer’s return link can also complete fulfilment. Accepted voucher emails and balances appear under Gift vouchers in the studio dashboard.
