import * as webpush from "web-push";
import { createHash, randomUUID } from "node:crypto";
import { read, modify, getDiary, editDiary, requireThat } from "./store";
const keyFile = "push/application-key.json";
async function keys() {
  const { data } = await read(keyFile, {});
  if (data.publicKey) return data;
  const pair = webpush.generateVAPIDKeys();
  return modify(keyFile, {}, (stored) => {
    if (!stored.publicKey) Object.assign(stored, pair);
    return stored;
  });
}
export async function pushKey() {
  return (await keys()).publicKey;
}
export function subscribe(d, userId, s) {
  let endpoint;
  try {
    endpoint = new URL(s?.endpoint);
  } catch {
    throw Error("Invalid push endpoint");
  }
  const host = endpoint.hostname;
  requireThat(
    endpoint.protocol === "https:" &&
      !endpoint.username &&
      !endpoint.password &&
      !endpoint.port &&
      (host === "fcm.googleapis.com" ||
        host === "web.push.apple.com" ||
        host.endsWith(".push.apple.com") ||
        host.endsWith(".push.services.mozilla.com") ||
        host.endsWith(".notify.windows.com")),
    "This browser does not support studio notifications.",
  );
  requireThat(
    /^[\w-]{86,90}$/.test(s.keys?.p256dh) &&
      /^[\w-]{20,25}$/.test(s.keys?.auth),
    "Invalid browser subscription.",
  );
  d.devices ??= {};
  for (const uid in d.devices)
    d.devices[uid] = d.devices[uid].filter((v) => v.endpoint !== s.endpoint);
  d.devices[userId] = [
    ...(d.devices[userId] || []).slice(-4),
    {
      endpoint: s.endpoint,
      keys: { p256dh: s.keys.p256dh, auth: s.keys.auth },
    },
  ];
}
// A short lease prevents parallel checkout and cron requests from delivering the same event.
export async function deliver() {
  const snapshot = await getDiary();
  if (
    !snapshot.notices?.some(
      (n) =>
        n.push === "pending" &&
        !n.read &&
        (snapshot.devices?.[n.userId] || []).length,
    )
  )
    return;
  const lease = randomUUID(),
    now = Date.now();
  const batch = await editDiary((d) =>
    (d.notices || [])
      .filter(
        (n) =>
          n.push === "pending" &&
          !n.read &&
          (!n.leaseUntil || n.leaseUntil < now) &&
          d.devices?.[n.userId]?.length,
      )
      .slice(0, 20)
      .map((n) => {
        n.lease = lease;
        n.leaseUntil = now + 90000;
        return {
          id: n.id,
          userId: n.userId,
          title: n.title,
          body: n.body,
          devices: d.devices[n.userId],
        };
      }),
  );
  if (!batch.length) return;
  const k = await keys();
  for (const n of batch) {
    const failed = [],
      expired = [];
    await Promise.all(
      n.devices.map(async (s) => {
        try {
          await webpush.sendNotification(
            s,
            JSON.stringify({
              id: n.id,
              title: n.title,
              body: "Open your studio account for details.",
            }),
            {
              TTL: 86400,
              timeout: 5000,
              topic: createHash("sha256")
                .update(n.id)
                .digest("hex")
                .slice(0, 32),
              vapidDetails: {
                subject: "mailto:lushladiesbeauty@hotmail.co.uk",
                publicKey: k.publicKey,
                privateKey: k.privateKey,
              },
            },
          );
        } catch (e) {
          if ([404, 410].includes(e.statusCode)) expired.push(s.endpoint);
          else failed.push(s.endpoint);
        }
      }),
    );
    await editDiary((d) => {
      const event = d.notices.find((v) => v.id === n.id);
      if (event?.lease !== lease) return;
      event.push = failed.length ? "pending" : "sent";
      event.leaseUntil = failed.length ? Date.now() + 60000 : 0;
      d.devices[n.userId] = (d.devices[n.userId] || []).filter(
        (s) => !expired.includes(s.endpoint),
      );
    });
  }
}
