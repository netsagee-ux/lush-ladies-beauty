"use client";
import { useState } from "react";
export default function PaymentSettings({
  providers = {},
  preview = false,
  refresh,
}) {
  const [msg, notice] = useState(""),
    [busy, setBusy] = useState(false);
  async function save(e, provider) {
    e.preventDefault();
    if (preview) return;
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form)),
      disable = e.nativeEvent.submitter?.value === "disable";
    setBusy(true);
    notice("");
    try {
      const r = await fetch("/api/gateways", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, ...fields, disable, enabled: true }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      form.reset();
      refresh?.();
      notice(
        disable
          ? "The method is hidden from checkout."
          : "Keys saved. This method is available at checkout.",
      );
    } catch (e) {
      notice(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>Payment settings</h2>
      <p>
        {preview
          ? "Sample settings. To enter real keys, sign in to the private studio dashboard."
          : "Connect the studio’s own merchant accounts. Saved credentials stay hidden. Leave a field blank to keep its current value."}
      </p>
      {msg && (
        <p role="status" className="notice">
          {msg}
        </p>
      )}
      {["stripe", "sumup"].map((id) => (
        <form key={id} className="gateway stack" onSubmit={(e) => save(e, id)}>
          <h3>{id === "stripe" ? "Stripe" : "SumUp"}</h3>
          <small>
            {providers[id]?.enabled
              ? "Enabled" +
                (providers[id].mode ? " · " + providers[id].mode : "")
              : "Not enabled"}
          </small>
          {(id === "stripe"
            ? [
                ["publishable", "Publishable key"],
                ["secret", "Secret key"],
                ["webhook", "Webhook signing secret"],
              ]
            : [
                ["merchant", "Merchant code"],
                ["apiKey", "API key"],
              ]
          ).map(([name, label]) => (
            <label key={name}>
              {label}
              <input
                type="password"
                name={name}
                readOnly={preview}
                placeholder={
                  preview
                    ? "Private dashboard only"
                    : providers[id]?.configured
                      ? "Saved securely"
                      : "Enter " + label.toLowerCase()
                }
                autoComplete="new-password"
                maxLength={600}
              />
            </label>
          ))}
          {id === "stripe" ? (
            <small>
              In Stripe, add a webhook for payment_intent.succeeded and checkout.session.completed at{" "}
              <code>
                {typeof window === "undefined" ? "" : window.location.origin}
                /api/payment/webhook
              </code>
              .
            </small>
          ) : (
            <small>
              Use the API key and merchant code for the SumUp account receiving
              GBP payments. Online card payments must be enabled on that
              account.
            </small>
          )}
          <div className="actions">
            <button
              disabled={busy || preview}
              value="enable"
              className="btn dark"
            >
              Save and enable {id === "stripe" ? "Stripe" : "SumUp"}
            </button>
            {providers[id]?.enabled && (
              <button
                disabled={busy || preview}
                value="disable"
                className="textbtn"
              >
                Disable
              </button>
            )}
          </div>
        </form>
      ))}
    </section>
  );
}
