import { fulfilVoucher } from "../../../../lib/voucher-orders";
import Stripe from "stripe";
import { gateway } from "../../../../lib/gateways";
import { settlePayment } from "../../../../lib/payments";
import { deliver } from "../../../../lib/notifications";
import { after } from "next/server";
export async function POST(req) {
  const k = await gateway("stripe");
  if (!k.secret || !k.webhook) return new Response(null, { status: 503 });
  let event;
  try {
    event = new Stripe(k.secret).webhooks.constructEvent(
      await req.text(),
      req.headers.get("stripe-signature"),
      k.webhook,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  const i = event.data.object;
  if (event.type === "checkout.session.completed" && i.metadata?.voucherOrder) {
    try { await fulfilVoucher(i); }
    catch { return new Response(null, {status:503}); }
  }
  if (event.type === "payment_intent.succeeded" && i.metadata?.bookingId) {
    await settlePayment(
      "stripe",
      i.metadata.bookingId,
      i.id,
      i.amount_received,
      i.currency,
    );
    after(() => deliver().catch(() => {}));
  }
  return Response.json({ received: true });
}
