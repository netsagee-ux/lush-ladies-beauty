import { editDiary, ready } from "../../../lib/store";
import { note, offerAlerts } from "../../../lib/appointments";
import { deliver } from "../../../lib/notifications";
import { formatTime } from "../../../lib/salon";
export const dynamic = "force-dynamic";
export async function GET(req) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 401 });
  if (!ready()) return Response.json({ ready: false }, { status: 503 });
  await editDiary((d) => {
    const now = Date.now();
    for (const b of d.bookings) {
      const until = Date.parse(b.start) - now;
      if (b.status === "confirmed" && until > 0 && until <= 36 * 3600000)
        note(
          d,
          b.userId,
          "Appointment reminder",
          b.service + " with Claire on " + formatTime(b.start),
          "reminder-" + b.id + "-" + b.start,
        );
    }
    offerAlerts(d);
  });
  await deliver();
  return Response.json({ ok: true });
}
