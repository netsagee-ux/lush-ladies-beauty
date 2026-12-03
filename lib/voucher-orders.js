import Stripe from "stripe";
import { randomBytes } from "node:crypto";
import { gateway, gatewayStatus } from "./gateways";
import { editDiary, getDiary, modify, read, ready, requireThat } from "./store";
import { voucherMessage } from "./voucher-mail";

const key = (id) => "vouchers/orders/" + id + ".json";
const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const emailAddress = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const clean = (v) => (typeof v === "string" ? v.trim() : "");
export async function voucherOptions() {
  if (!ready()) return { enabled: false, lashPrice: null };
  const d = await getDiary();
  const price = d.services.find((s) => s.id === "lash-lift" && s.active)?.price;
  const lashPrice =
    Number.isSafeInteger(price) && price >= 100 && price <= 100000
      ? price
      : null;
  if (!process.env.RESEND_API_KEY || !process.env.VOUCHER_FROM_EMAIL)
    return { enabled: false, lashPrice };
  const { stripe } = await gatewayStatus();
  return { enabled: stripe.enabled && stripe.mode === "Live", lashPrice };
}

export async function startVoucher(input, origin) {
  const { enabled, lashPrice } = await voucherOptions();
  requireThat(
    enabled,
    "Please arrange your voucher with Claire on WhatsApp.",
    503,
  );
  const { id, kind } = input;
  const recipient = clean(input.recipient),
    sender = clean(input.sender),
    email = clean(input.email);
  requireThat(
    uuid.test(id) && ["credit", "lash"].includes(kind),
    "Please reload the voucher form.",
  );
  requireThat(
    recipient && recipient.length <= 70 && sender && sender.length <= 70,
    "Enter both names.",
  );
  requireThat(
    email.length <= 254 && emailAddress.test(email),
    "Enter a delivery email address.",
  );
  const amount =
    kind === "lash"
      ? lashPrice
      : /^\d{1,4}(?:\.\d{1,2})?$/.test(input.amount)
        ? Math.round(Number(input.amount) * 100)
        : 0;
  requireThat(
    Number.isSafeInteger(amount) && amount >= 100 && amount <= 100000,
    kind === "lash"
      ? "Ask Claire to confirm the lash lift price."
      : "Choose an amount between £1 and £1,000.",
  );
  const details = { kind, amount, recipient, sender, email };
  await modify(key(id), {}, (d) => {
    if (d.id)
      requireThat(
        Object.entries(details).every(([k, v]) => d[k] === v),
        "Please start a new voucher request.",
        409,
      );
    else Object.assign(d, details, { id, created: new Date().toISOString() });
  });
  const stripe = new Stripe((await gateway("stripe")).secret);
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      payment_method_types: ["card"],
      client_reference_id: id,
      metadata: { voucherOrder: id },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gbp",
            unit_amount: amount,
            product_data: {
              name:
                kind === "lash"
                  ? "Lush Ladies Beauty · LVL lash lift gift voucher"
                  : "Lush Ladies Beauty · Studio gift voucher",
            },
          },
        },
      ],
      success_url:
        origin + "/vouchers?receipt={CHECKOUT_SESSION_ID}#voucher-order",
      cancel_url: origin + "/vouchers#voucher-order",
    },
    { idempotencyKey: "lush-voucher/" + id },
  );
  requireThat(
    session.status === "open" && session.url,
    "This checkout has closed. Check your email or message Claire before trying again.",
    409,
  );
  return session.url;
}

// The webhook and the buyer’s return may both arrive. One order issues one code.
export async function fulfilVoucher(session) {
  const id = session.metadata?.voucherOrder;
  requireThat(
    uuid.test(id) && session.client_reference_id === id,
    "Voucher order not found.",
    404,
  );
  requireThat(
    session.mode === "payment" &&
      session.payment_status === "paid" &&
      session.currency === "gbp",
    "Your payment has not yet been confirmed.",
    409,
  );
  const { data: order } = await read(key(id), {});
  requireThat(
    order.id === id && order.amount === session.amount_total,
    "Voucher payment details do not match.",
    409,
  );
  const voucher = await editDiary((d) => {
    const existing = d.vouchers.find((v) => v.orderId === id);
    if (existing) {
      requireThat(
        existing.session === session.id,
        "Please contact Claire about this payment.",
        409,
      );
      return existing;
    }
    const v = {
      orderId: id,
      session: session.id,
      code: randomBytes(10).toString("hex").toUpperCase(),
      kind: order.kind,
      amount: order.amount,
      balance: order.amount,
      recipient: order.recipient,
      sender: order.sender,
      email: order.email,
      issued: new Date().toISOString(),
    };
    d.vouchers.push(v);
    return v;
  });
  if (voucher.emailAccepted) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": "lush-voucher/" + id,
    },
    body: JSON.stringify({
      from: process.env.VOUCHER_FROM_EMAIL,
      to: [voucher.email],
      subject: "Your Lush Ladies Beauty gift voucher",
      text: voucherMessage(voucher),
    }),
  });
  requireThat(
    response.ok,
    "Your payment was received. Voucher email delivery is pending.",
    503,
  );
  await editDiary((d) => {
    const v = d.vouchers.find((v) => v.orderId === id);
    v.emailAccepted ||= new Date().toISOString();
  });
}
export async function confirmVoucher(id) {
  requireThat(
    /^cs_(live|test)_[A-Za-z0-9]{16,150}$/.test(id),
    "Please check your voucher confirmation link.",
  );
  const { secret } = await gateway("stripe");
  requireThat(secret, "Message Claire to check your voucher.", 503);
  await fulfilVoucher(await new Stripe(secret).checkout.sessions.retrieve(id));
}
