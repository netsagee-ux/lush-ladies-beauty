import { NextResponse, after } from "next/server";
import { randomUUID, randomBytes } from "node:crypto";
import {
  getDiary,
  editDiary,
  ready,
  freshDiary,
  requireThat,
  StudioError,
} from "../../../lib/store";
import {
  current,
  authenticate,
  ownerSetupStatus,
  signout,
  limit,
  cookieName,
} from "../../../lib/auth";
import { categories, formatTime } from "../../../lib/salon";
import {
  activeOffers,
  offerAction,
  bookingPrice,
  profileFor,
  note,
  safeBooking,
} from "../../../lib/appointments";
import { deliver, pushKey, subscribe } from "../../../lib/notifications";
import { gatewayStatus } from "../../../lib/gateways";
export const dynamic = "force-dynamic";
const reply = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
const fail = (e) =>
  reply(
    {
      error:
        e instanceof StudioError
          ? e.message
          : "The diary is temporarily unavailable. Please try again or message Claire.",
    },
    e instanceof StudioError ? e.status : 503,
  );
const str = (v, max = 120) =>
  String(v || "")
    .trim()
    .slice(0, max);
const own = (u) =>
  requireThat(u?.role === "owner", "Please sign in to the studio.", 403);
const slotEnd = (s) => Date.parse(s.start) + s.minutes * 60000;
const vacant = (d, s) =>
  !d.bookings.some((b) => b.status === "confirmed" && b.slotId === s.id);
const available = (d, s) =>
  s.open &&
  Date.parse(s.start) > Date.now() &&
  vacant(d, s) &&
  d.services.some((x) => x.id === s.serviceId && x.active);
const expose = (d) => ({
  services: d.services.filter((s) => s.active),
  slots: d.slots
    .filter((s) => available(d, s))
    .map(({ id, serviceId, start, minutes, price }) => ({
      id,
      serviceId,
      start,
      minutes,
      price,
    })),
  offers: activeOffers(d),
  banner: d.banner,
  reviews: d.reviews
    .filter((r) => r.published)
    .map(({ id, name, text }) => ({ id, name, text })),
  gallery: d.gallery,
});
export async function GET(req) {
  try {
    const mode = req.nextUrl.searchParams.get("view") || "public";
    if (mode === "public") {
      const d = ready() ? await getDiary() : freshDiary();
      return reply({ ...expose(d), connected: ready() });
    }
    if (mode === "ownerSetup") return reply(await ownerSetupStatus());
    const u = await current(req);
    if (mode === "pushKey") {
      requireThat(u, "Please sign in first.", 401);
      return reply({ key: await pushKey() });
    }
    if (mode === "account") {
      if (!u) return reply({ user: null, bookings: [] });
      const d = await getDiary(),
        providers = await gatewayStatus();
      return reply({
        user: { ...u, ...profileFor(d, u) },
        bookings: d.bookings.filter((x) => x.userId === u.id).map(safeBooking),
        offers: activeOffers(d),
        notices: (d.notices || [])
          .filter((n) => n.userId === u.id)
          .slice(-75)
          .reverse()
          .map(({ id, title, body, created, read }) => ({
            id,
            title,
            body,
            created,
            read,
          })),
        providers: Object.keys(providers).filter((k) => providers[k].enabled),
      });
    }
    own(u);
    const { devices, notices, profiles, ...diary } = await getDiary();
    return reply({ user: u, ...diary, providers: await gatewayStatus() });
  } catch (e) {
    return fail(e);
  }
}
export async function POST(req) {
  try {
    const origin = req.headers.get("origin");
    requireThat(
      origin && new URL(origin).host === req.headers.get("host"),
      "Please use the form on this website.",
      403,
    );
    requireThat(
      req.headers.get("content-type")?.includes("application/json"),
      "Use the website form.",
      415,
    );
    const raw = await req.text();
    requireThat(raw.length < 34000, "This form is too long.", 413);
    let b;
    try {
      b = JSON.parse(raw);
    } catch {
      throw new StudioError("Check the form and try again.");
    }
    if (["signup", "login", "book", "reschedule"].includes(b.action)) {
      throw new StudioError("Customer accounts are planned for the second update. Please arrange your visit with Claire on WhatsApp.", 409);
    }
    if (["ownerLogin", "ownerSetup"].includes(b.action)) {
      const { user, token } = await authenticate(req, b),
        out = reply({ user });
      out.cookies.set(cookieName, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 604800,
      });
      return out;
    }
    if (b.action === "logout") {
      await signout(req);
      const out = reply({ ok: true });
      out.cookies.delete(cookieName);
      return out;
    }
    const user = await current(req);
    requireThat(user, "Sign in to continue.", 401);
    if (
      ![
        "book",
        "cancel",
        "reschedule",
        "review",
        "profile",
        "notificationRead",
        "device",
        "removeDevice",
      ].includes(b.action)
    )
      own(user);
    if (b.action === "book" || b.action === "review")
      await limit(req, b.action, 12);
    const response = await editDiary((d) => {
      const booking = d.bookings.find((x) => x.id === b.bookingId),
        slot = d.slots.find((s) => s.id === b.slotId);
      const validTarget = () =>
        requireThat(
          slot && available(d, slot),
          "This time is no longer available. Choose another time.",
          409,
        );
      if (b.action === "book") {
        const existing = d.bookings.find(
          (x) =>
            x.userId === user.id &&
            x.slotId === b.slotId &&
            x.status === "confirmed",
        );
        if (existing) return { booking: safeBooking(existing) };
        validTarget();
        requireThat(
          b.consent === true,
          "Please read and accept the booking terms.",
        );
        const record = {
          id: randomUUID(),
          slotId: slot.id,
          serviceId: slot.serviceId,
          service: d.services.find((s) => s.id === slot.serviceId).name,
          start: slot.start,
          minutes: slot.minutes,
          ...bookingPrice(d, slot, b.offerId),
          userId: user.id,
          name: profileFor(d, user).name,
          email: user.email,
          phone: str(b.phone, 25),
          status: "confirmed",
          created: new Date().toISOString(),
          consentAt: new Date().toISOString(),
          payment: "Due at the studio",
        };
        requireThat(
          /^[+()\d\s-]{7,25}$/.test(record.phone),
          "Enter a contact number.",
        );
        d.bookings.push(record);
        note(
          d,
          user.id,
          "Appointment confirmed",
          record.service + " with Claire on " + formatTime(record.start),
          "booking-" + record.id,
        );
        return { booking: safeBooking(record) };
      }
      if (b.action === "cancel" || b.action === "reschedule") {
        requireThat(
          booking && (booking.userId === user.id || user.role === "owner"),
          "Booking not found.",
          404,
        );
        requireThat(
          booking.status === "confirmed",
          "This appointment is already closed.",
          409,
        );
        requireThat(
          user.role === "owner" ||
            Date.parse(booking.start) - Date.now() >= 86400000,
          "For changes within 24 hours, please contact Claire.",
          409,
        );
        if (b.action === "cancel") {
          booking.status = "cancelled";
          if (booking.paidOnline) booking.refundReview = true;
        } else {
          validTarget();
          requireThat(
            booking.serviceId === slot.serviceId,
            "Choose a time for the same treatment.",
          );
          Object.assign(booking, {
            slotId: slot.id,
            start: slot.start,
            minutes: slot.minutes,
          });
        }
        note(
          d,
          booking.userId,
          b.action === "cancel" ? "Appointment cancelled" : "Appointment moved",
          booking.service + " · " + formatTime(booking.start),
        );
        return { ok: true };
      }
      if (b.action === "review") {
        requireThat(
          booking?.userId === user.id && booking.status === "completed",
          "You can leave a review after your visit.",
        );
        requireThat(
          !d.reviews.some((r) => r.bookingId === booking.id),
          "You have already reviewed this visit.",
        );
        const text = str(b.text, 1500);
        requireThat(
          text.length >= 8,
          "Please write a little more about your visit.",
        );
        d.reviews.push({
          id: randomUUID(),
          bookingId: booking.id,
          name: user.name.split(" ")[0],
          text,
          published: false,
        });
        return { ok: true };
      }
      if (b.action === "profile") {
        d.profiles ??= {};
        const name = str(b.name, 80),
          phone = str(b.phone, 25);
        requireThat(
          name && (!phone || /^[+()\d\s-]{7,25}$/.test(phone)),
          "Check your name and contact number.",
        );
        d.profiles[user.id] = { name, phone, offerAlerts: !!b.offerAlerts };
      } else if (b.action === "notificationRead") {
        for (const n of d.notices || [])
          if (n.userId === user.id) n.read = true;
      } else if (b.action === "device") {
        subscribe(d, user.id, b.subscription);
      } else if (b.action === "removeDevice") {
        if (d.devices?.[user.id])
          d.devices[user.id] = d.devices[user.id].filter(
            (s) => s.endpoint !== b.endpoint,
          );
      } else if (b.action === "offer" || b.action === "endOffer") {
        offerAction(d, b);
      } else if (b.action === "service") {
        const name = str(b.name, 100),
          category = str(b.category, 20);
        const price =
          b.price === "" || b.price == null
            ? null
            : Math.round(Number(b.price) * 100);
        const minutes =
          b.minutes === "" || b.minutes == null ? null : Number(b.minutes);
        requireThat(
          name &&
            categories.some((c) => c.slug === category) &&
            (price === null ||
              (Number.isSafeInteger(price) &&
                price >= 0 &&
                price <= 1000000)) &&
            (minutes === null ||
              (Number.isInteger(minutes) && minutes >= 5 && minutes <= 600)),
          "Check the service name, category, price and duration.",
        );
        const id = b.id || randomUUID(),
          data = {
            id,
            name,
            category,
            price,
            minutes,
            active: b.active !== false,
          };
        const old = d.services.find((s) => s.id === id);
        if (old) Object.assign(old, data);
        else d.services.push(data);
      } else if (b.action === "slot") {
        const svc = d.services.find((s) => s.id === b.serviceId && s.active),
          start = new Date(b.start).getTime();
        requireThat(
          svc?.minutes && svc.price != null,
          "Set a price and duration before releasing appointments.",
        );
        requireThat(
          Number.isFinite(start) &&
            start > Date.now() &&
            start < Date.now() + 366 * 86400000,
          "Choose a future time within the next year.",
        );
        const end = start + svc.minutes * 60000;
        requireThat(
          !d.slots.some(
            (s) =>
              (s.open || !vacant(d, s)) &&
              Date.parse(s.start) < end &&
              start < slotEnd(s),
          ),
          "This overlaps another time in the diary.",
          409,
        );
        d.slots.push({
          id: randomUUID(),
          start: new Date(start).toISOString(),
          minutes: svc.minutes,
          price: svc.price,
          serviceId: svc.id,
          open: true,
        });
      } else if (b.action === "closeSlot") {
        requireThat(
          slot && vacant(d, slot),
          "Reschedule the booking before closing this slot.",
        );
        slot.open = false;
      } else if (b.action === "visit") {
        requireThat(booking, "Booking not found.", 404);
        booking.privateNote = str(b.note, 1200);
        booking.patchTest = ["Not recorded", "To arrange", "Recorded"].includes(
          b.patchTest,
        )
          ? b.patchTest
          : "Not recorded";
        if (!booking.paymentProvider && !booking.paidOnline)
          booking.payment = [
            "Due at the studio",
            "Deposit received",
            "Paid",
          ].includes(b.payment)
            ? b.payment
            : booking.payment;
        if (b.complete && booking.status === "confirmed") {
          requireThat(
            Date.parse(booking.start) <= Date.now(),
            "The visit has not taken place yet.",
          );
          booking.status = "completed";
        }
      } else if (b.action === "voucher") {
        const p = Math.round(Number(b.amount) * 100);
        requireThat(
          Number.isInteger(p) && p > 0 && p <= 100000,
          "Enter a voucher amount between 1p and £1,000.",
        );
        const email = str(b.email, 254);
        requireThat(!email || /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email), "Check the voucher email address.");
        d.vouchers.push({
          kind: b.kind === "lash" ? "lash" : "credit",
          sender: str(b.sender, 70),
          email,
          code: randomBytes(6).toString("hex").toUpperCase(),
          amount: p,
          balance: p,
          issued: new Date().toISOString(),
          recipient: str(b.recipient, 80),
        });
      } else if (b.action === "redeem") {
        const voucher = d.vouchers.find(
          (v) => v.code === str(b.code).toUpperCase(),
        );
        const amount = Math.round(Number(b.amount) * 100);
        requireThat(
          voucher &&
            amount > 0 &&
            Number.isSafeInteger(amount) &&
            amount <= voucher.balance,
          "Check the code and remaining balance.",
        );
        voucher.balance -= amount;
      } else if (b.action === "moderate") {
        const review = d.reviews.find((r) => r.id === b.id);
        requireThat(review, "Review not found.");
        review.published = Boolean(b.publish);
      } else if (b.action === "banner") {
        d.banner = str(b.text, 160);
      } else if (b.action === "gallery") {
        const url = new URL(b.url);
        requireThat(
          url.protocol === "https:" && !url.username && !url.password,
          "Enter a public HTTPS photo URL.",
        );
        requireThat(
          str(b.title, 100) && b.consent === true,
          "Add a caption and confirm permission.",
        );
        d.gallery.push({
          id: randomUUID(),
          src: url.href,
          caption: str(b.title, 100),
          category:
            categories.find((c) => c.slug === b.category)?.name || "Studio",
        });
      } else if (b.action === "removePhoto") {
        d.gallery = d.gallery.filter((p) => p.id !== b.id);
      } else throw new StudioError("Unknown action.");
      return { ok: true };
    });
    if (["book", "cancel", "reschedule", "offer"].includes(b.action))
      after(() => deliver().catch(() => {}));
    return reply(response);
  } catch (e) {
    return fail(e);
  }
}
