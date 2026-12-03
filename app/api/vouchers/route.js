import { limit } from "../../../lib/auth";
import { requireThat, StudioError } from "../../../lib/store";
import {
  voucherOptions,
  startVoucher,
  confirmVoucher,
} from "../../../lib/voucher-orders";
export const dynamic = "force-dynamic";
function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function GET() {
  try {
    return json(await voucherOptions());
  } catch {
    return json({ enabled: false, lashPrice: null });
  }
}
export async function POST(req) {
  try {
    const origin = req.headers.get("origin");
    requireThat(
      origin && new URL(origin).host === req.headers.get("host"),
      "Use the studio website.",
      403,
    );
    await limit(req, "voucher-checkout", 35);
    const raw = await req.text();
    requireThat(raw.length < 2400, "The voucher form is too long.");
    const b = JSON.parse(raw);
    if (b.session) {
      await confirmVoucher(b.session);
      return json({
        message: "Payment received. Your voucher email has been dispatched.",
      });
    }
    return json({ url: await startVoucher(b, origin) });
  } catch (error) {
    return json(
      {
        error:
          error instanceof StudioError
            ? error.message
            : "Please contact Claire if you need help with your voucher.",
      },
      error instanceof StudioError ? error.status : 503,
    );
  }
}
