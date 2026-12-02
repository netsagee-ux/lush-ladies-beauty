import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import Stripe from "stripe";
import { read, modify, ready, requireThat } from "./store";
const path = "billing/gateways-v1.json";
const fields = {
  stripe: ["publishable", "secret", "webhook"],
  sumup: ["merchant", "apiKey"],
};
function master() {
  const key = Buffer.from(process.env.PAYMENT_ENCRYPTION_KEY || "", "base64");
  requireThat(
    key.length === 32,
    "The studio owner needs to finish secure payment storage in hosting settings.",
    503,
  );
  return key;
}
function seal(value, provider) {
  const iv = randomBytes(12),
    c = createCipheriv("aes-256-gcm", master(), iv);
  c.setAAD(Buffer.from(provider));
  const output = Buffer.concat([
    c.update(JSON.stringify(value), "utf8"),
    c.final(),
  ]);
  return [iv, c.getAuthTag(), output]
    .map((b) => b.toString("base64"))
    .join(".");
}
function open(value, provider) {
  if (!value) return {};
  const [iv, tag, body] = value.split(".").map((v) => Buffer.from(v, "base64"));
  const c = createDecipheriv("aes-256-gcm", master(), iv);
  c.setAAD(Buffer.from(provider));
  c.setAuthTag(tag);
  return JSON.parse(
    Buffer.concat([c.update(body), c.final()]).toString("utf8"),
  );
}
export async function gatewayStatus() {
  const { data } = ready() ? await read(path, {}) : { data: {} };
  return Object.fromEntries(
    Object.keys(fields).map((k) => [
      k,
      {
        enabled: !!data[k]?.enabled,
        configured: !!data[k]?.sealed,
        mode: data[k]?.mode || null,
      },
    ]),
  );
}
export async function gateway(k) {
  requireThat(fields[k], "Unknown payment method.");
  return open((await read(path, {})).data[k]?.sealed, k);
}
export async function sumapi(key, endpoint, init = {}) {
  const r = await fetch("https://api.sumup.com" + endpoint, {
    ...init,
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) {
    const e = new Error("SumUp returned " + r.status);
    e.http = r.status;
    throw e;
  }
  return r.status === 204 ? {} : r.json();
}
export async function saveGateway(provider, input) {
  requireThat(Object.hasOwn(fields, provider), "Unknown payment method.");
  if (input.disable) {
    await modify(path, {}, (d) => {
      if (d[provider]) d[provider].enabled = false;
    });
    return;
  }
  master();
  const snapshot = (await read(path, {})).data[provider],
    values = open(snapshot?.sealed, provider);
  for (const f of fields[provider])
    if (typeof input[f] === "string" && input[f].trim())
      values[f] = input[f].trim().slice(0, 600);
  requireThat(
    fields[provider].every((f) => values[f]),
    "Enter all the keys for this payment method.",
  );
  let mode = "Merchant";
  if (provider === "stripe") {
    requireThat(
      /^pk_(test|live)_/.test(values.publishable) &&
        /^(sk|rk)_(test|live)_/.test(values.secret) &&
        /^whsec_/.test(values.webhook),
      "Check the Stripe publishable, secret and webhook signing keys.",
    );
    mode = values.secret.includes("_test_") ? "Test" : "Live";
    requireThat(
      values.publishable.includes("_test_") === (mode === "Test"),
      "Use Stripe keys from the same mode.",
    );
    try {
      await new Stripe(values.secret).balance.retrieve();
    } catch {
      requireThat(
        false,
        "Stripe could not verify the secret key. Check the key and its permissions.",
      );
    }
  } else {
    requireThat(
      /^[A-Za-z0-9_-]{5,35}$/.test(values.merchant),
      "Check your SumUp merchant code.",
    );
    try {
      const r = await sumapi(values.apiKey, "/v0.1/me");
      requireThat(
        (r.merchant_profile?.merchant_code || r.merchant_code) ===
          values.merchant,
        "This API key belongs to a different SumUp merchant.",
      );
    } catch {
      requireThat(
        false,
        "SumUp could not verify this API key and merchant code.",
      );
    }
  }
  const sealed = seal(values, provider);
  await modify(path, {}, (d) => {
    requireThat(
      (d[provider]?.sealed || null) === (snapshot?.sealed || null),
      "The payment settings changed. Reload and try again.",
      409,
    );
    d[provider] = { enabled: input.enabled !== false, sealed, mode };
  });
}
