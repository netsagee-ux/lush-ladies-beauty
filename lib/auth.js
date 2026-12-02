import {
  createHash,
  randomBytes,
  scrypt as scryptCb,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import { promisify } from "node:util";
import { read, modify, requireThat } from "./store";
const scrypt = promisify(scryptCb);
const hash = (v) => createHash("sha256").update(v).digest("hex");
const safe = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const accountKey = (email) => "auth/account/" + hash(email) + ".json";
const sessionKey = (token) => "auth/session/" + hash(token) + ".json";
export const cookieName = "lush_session";
export async function current(req) {
  const token = req.cookies.get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const { data } = await read(sessionKey(token), {});
  return data.expires > Date.now() ? data.user : null;
}
export async function limit(req, kind, max = 15) {
  // Bucket by the address Vercel sets at its edge. Avoid storing the address itself.
  const ip =
    req.headers.get("x-vercel-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "local";
  const bucket = Math.floor(Date.now() / 900000);
  await modify(
    "limits/" + hash(ip + ":" + kind + ":" + bucket) + ".json",
    { count: 0 },
    (d) => {
      requireThat(
        d.count < max,
        "Please wait a few minutes before trying again.",
        429,
      );
      d.count++;
    },
  );
}
export async function authenticate(req, body) {
  const email = String(body.email || "")
      .trim()
      .toLowerCase(),
    password = String(body.password || "");
  requireThat(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254,
    "Enter a valid email address.",
  );
  requireThat(
    password.length >= 10 && password.length <= 160,
    "Use a password between 10 and 160 characters.",
  );
  await limit(req, "access");
  let user;
  if (body.action === "signup") {
    const name = String(body.name || "")
      .trim()
      .slice(0, 80);
    requireThat(name, "Enter your name.");
    const salt = randomBytes(16).toString("hex"),
      digest = (await scrypt(password, salt, 64)).toString("hex");
    user = { id: randomUUID(), name, email, role: "client" };
    await modify(accountKey(email), {}, (d) => {
      requireThat(
        !d.id,
        "This email already has an account. Please sign in.",
        409,
      );
      Object.assign(d, user, { salt, digest });
    });
  } else if (body.action === "ownerLogin") {
    const adminSecret = process.env.LUSH_OWNER_PASSWORD,
      adminEmail = process.env.LUSH_OWNER_EMAIL;
    requireThat(
      adminSecret && adminEmail,
      "Studio access has not been set up. Contact the site owner.",
      503,
    );
    requireThat(
      email === adminEmail.toLowerCase() &&
        safe(Buffer.from(hash(password)), Buffer.from(hash(adminSecret))),
      "Please check your email and password.",
      401,
    );
    user = { id: "studio-owner", name: "Studio owner", email, role: "owner" };
  } else {
    const { data } = await read(accountKey(email), {});
    const attempt = await scrypt(
      password,
      data.salt || "unused-placeholder",
      64,
    );
    requireThat(
      data.digest && safe(attempt, Buffer.from(data.digest, "hex")),
      "Please check your email and password.",
      401,
    );
    user = { id: data.id, name: data.name, email: data.email, role: "client" };
  }
  const token = randomBytes(32).toString("hex");
  await modify(sessionKey(token), {}, (d) =>
    Object.assign(d, { user, expires: Date.now() + 7 * 86400000 }),
  );
  return { token, user };
}
export async function signout(req) {
  const token = req.cookies.get(cookieName)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token))
    await modify(sessionKey(token), {}, (d) => {
      d.expires = 0;
      delete d.user;
    });
}
