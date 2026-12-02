import { current, limit } from "../../../lib/auth";
import { requireThat, StudioError } from "../../../lib/store";
import { gatewayStatus, saveGateway } from "../../../lib/gateways";
export async function POST(req) {
  try {
    requireThat(
      req.headers.get("origin") &&
        new URL(req.headers.get("origin")).host === req.headers.get("host"),
      "Use the studio dashboard.",
      403,
    );
    const u = await current(req);
    requireThat(u?.role === "owner", "Studio access required.", 403);
    await limit(req, "gateway-settings", 12);
    const raw = await req.text();
    requireThat(raw.length < 6500, "The form is too long.");
    const b = JSON.parse(raw);
    await saveGateway(b.provider, b);
    return Response.json(
      { providers: await gatewayStatus() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof StudioError
            ? e.message
            : "Could not save the payment settings.",
      },
      { status: e instanceof StudioError ? e.status : 503 },
    );
  }
}
