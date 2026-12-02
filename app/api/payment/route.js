import Stripe from "stripe";
import { current, limit } from "../../../lib/auth";
import {
  getDiary,
  editDiary,
  requireThat,
  StudioError,
} from "../../../lib/store";
import { gateway, gatewayStatus, sumapi } from "../../../lib/gateways";
import { settlePayment } from "../../../lib/payments";
export const dynamic = "force-dynamic";
const json = (o) =>
  Response.json(o, { headers: { "Cache-Control": "no-store" } });
export async function POST(req) {
  try {
    requireThat(
      req.headers.get("origin") &&
        new URL(req.headers.get("origin")).host === req.headers.get("host"),
      "Use the website to pay.",
      403,
    );
    const user = await current(req);
    requireThat(user, "Please sign in to pay for your visit.", 401);
    await limit(req, "checkout", 40);
    const { bookingId, provider } = await req.json();
    requireThat(
      ["stripe", "sumup"].includes(provider),
      "Choose a payment method.",
    );
    const providers = await gatewayStatus();
    requireThat(
      providers[provider].enabled,
      "This payment method is unavailable.",
      503,
    );
    // Reserve one payment channel per visit before issuing an external payment request.
    const b = await editDiary((d) => {
      const v = d.bookings.find(
        (x) => x.id === bookingId && x.userId === user.id,
      );
      requireThat(v, "Appointment not found.", 404);
      if (v.paidOnline || v.payment === "Paid") return { paid: true };
      requireThat(
        v.status === "confirmed" &&
          v.price >= 30 &&
          v.payment !== "Deposit received",
        "Please arrange this payment directly with Claire.",
      );
      requireThat(
        !v.paymentProvider || v.paymentProvider === provider,
        "Continue with the payment method already selected for this visit.",
        409,
      );
      v.paymentProvider = provider;
      return { ...v };
    });
    if (b.paid) return json({ paid: true });
    const k = await gateway(provider),
      origin = req.headers.get("origin");
    let id, response;
    if (provider === "stripe") {
      const stripe = new Stripe(k.secret);
      const intent = b.paymentIntent
        ? await stripe.paymentIntents.retrieve(b.paymentIntent)
        : await stripe.paymentIntents.create(
            {
              amount: b.price,
              currency: "gbp",
              payment_method_types: ["card"],
              description: "Lush Ladies Beauty appointment",
              metadata: { bookingId: b.id, userId: b.userId },
            },
            { idempotencyKey: "appointment-" + b.id + "-" + b.price },
          );
      id = intent.id;
      if (intent.status === "succeeded") {
        await settlePayment(
          "stripe",
          b.id,
          id,
          intent.amount_received,
          intent.currency,
        );
        return json({ paid: true });
      }
      requireThat(
        intent.status !== "canceled",
        "Please contact Claire about this payment.",
      );
      response = {
        clientSecret: intent.client_secret,
        publishableKey: k.publishable,
      };
    } else {
      const ref = b.id;
      let checkout;
      if (b.paymentIntent)
        checkout = await sumapi(
          k.apiKey,
          "/v0.1/checkouts/" + encodeURIComponent(b.paymentIntent),
        );
      else {
        try {
          checkout = await sumapi(k.apiKey, "/v0.1/checkouts", {
            method: "POST",
            body: JSON.stringify({
              checkout_reference: ref,
              amount: b.price / 100,
              currency: "GBP",
              merchant_code: k.merchant,
              description: "Lush Ladies Beauty appointment",
              return_url: origin + "/api/payment/sumup",
              redirect_url: origin + "/account",
            }),
          });
        } catch (e) {
          if (e.http !== 409) throw e;
          const found = await sumapi(
            k.apiKey,
            "/v0.1/checkouts?checkout_reference=" + encodeURIComponent(ref),
          );
          checkout = found.find((v) => v.checkout_reference === ref);
        }
      }
      requireThat(
        checkout &&
          checkout.checkout_reference === ref &&
          Math.round(Number(checkout.amount) * 100) === b.price &&
          checkout.currency === "GBP",
        "Payment details could not be verified.",
        409,
      );
      id = checkout.id;
      if (checkout.status === "PAID") {
        await settlePayment("sumup", b.id, id, b.price, checkout.currency);
        return json({ paid: true });
      }
      requireThat(
        checkout.status === "PENDING",
        "Please contact Claire about this payment.",
      );
      response = { checkoutId: id };
    }
    await editDiary((state) => {
      const record = state.bookings.find((v) => v.id === b.id);
      requireThat(
        record?.status === "confirmed" &&
          record.paymentProvider === provider &&
          record.price === b.price,
        "The visit changed. Reload your account.",
        409,
      );
      requireThat(
        !record.paymentIntent || record.paymentIntent === id,
        "Payment details changed.",
        409,
      );
      record.paymentIntent = id;
    });
    return json(response);
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof StudioError
            ? e.message
            : "The payment service is unavailable. Please try again.",
      },
      { status: e instanceof StudioError ? e.status : 503 },
    );
  }
}
