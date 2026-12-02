import { randomUUID } from "node:crypto";
import { requireThat } from "./store";
export const activeOffers = (d, now = Date.now()) =>
  (d.offers || []).filter(
    (o) => o.active && Date.parse(o.start) <= now && now < Date.parse(o.end),
  );
export function bookingPrice(d, slot, offerId) {
  if (!offerId) return { price: slot.price };
  const offer = activeOffers(d).find(
    (o) => o.id === offerId && (!o.serviceId || o.serviceId === slot.serviceId),
  );
  requireThat(
    offer,
    "This offer has ended or is for a different treatment.",
    409,
  );
  return {
    price: Math.round((slot.price * (100 - offer.percent)) / 100),
    originalPrice: slot.price,
    offerTitle: offer.title,
  };
}
export const profileFor = (d, u) => ({
  name: u.name,
  phone: "",
  offerAlerts: false,
  ...d.profiles?.[u.id],
});
export function note(d, userId, title, body, key) {
  d.notices ??= [];
  if (key && d.notices.some((n) => n.userId === userId && n.key === key))
    return;
  d.notices.push({
    id: randomUUID(),
    userId,
    key: key || randomUUID(),
    title,
    body,
    created: new Date().toISOString(),
    read: false,
    push: "pending",
  });
}
export function offerAction(d, b) {
  d.offers ??= [];
  if (b.action === "endOffer") {
    const o = d.offers.find((x) => x.id === b.id);
    requireThat(o, "Offer not found.");
    o.active = false;
    return;
  }
  const title = String(b.title || "")
      .trim()
      .slice(0, 80),
    description = String(b.description || "")
      .trim()
      .slice(0, 280),
    percent = Number(b.percent),
    start = new Date(b.start),
    end = new Date(b.end);
  requireThat(
    title &&
      description &&
      Number.isInteger(percent) &&
      percent > 0 &&
      percent <= 100 &&
      Number.isFinite(+start) &&
      +end > Math.max(+start, Date.now()),
    "Check the offer, percentage and dates.",
  );
  requireThat(
    !b.serviceId || d.services.some((s) => s.id === b.serviceId && s.active),
    "Choose an active treatment.",
  );
  const offer = {
    id: randomUUID(),
    title,
    description,
    percent,
    serviceId: b.serviceId || "",
    start: start.toISOString(),
    end: end.toISOString(),
    active: true,
  };
  d.offers.push(offer);
  if (+start <= Date.now()) offerAlerts(d);
}
export function offerAlerts(d) {
  for (const o of activeOffers(d))
    for (const [userId, profile] of Object.entries(d.profiles || {})) {
      if (profile.offerAlerts)
        note(d, userId, "A new studio offer", o.title, "offer-" + o.id);
    }
}
export function safeBooking(b) {
  const { privateNote, patchTest, paymentIntent, ...out } = b;
  return out;
}
