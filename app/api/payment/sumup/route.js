import { after } from "next/server";
import { getDiary } from "../../../../lib/store";
import { gateway, sumapi } from "../../../../lib/gateways";
import { settlePayment } from "../../../../lib/payments";
import { deliver } from "../../../../lib/notifications";
export async function POST(req) {
  let b;
  try {
    b = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (
    b.event_type !== "CHECKOUT_STATUS_CHANGED" ||
    !/^[a-zA-Z0-9-]{12,64}$/.test(b.id || "")
  )
    return new Response(null, { status: 400 });
  const d = await getDiary();
  const booking = d.bookings.find(
    (v) => v.paymentProvider === "sumup" && v.paymentIntent === b.id,
  );
  if (!booking) return new Response(null, { status: 204 });
  const k = await gateway("sumup"),
    c = await sumapi(k.apiKey, "/v0.1/checkouts/" + encodeURIComponent(b.id));
  if (
    c.status === "PAID" &&
    c.checkout_reference === booking.id &&
    c.merchant_code === k.merchant
  ) {
    await settlePayment(
      "sumup",
      booking.id,
      c.id,
      Math.round(c.amount * 100),
      c.currency,
    );
    after(() => deliver().catch(() => {}));
  }
  return new Response(null, { status: 204 });
}
