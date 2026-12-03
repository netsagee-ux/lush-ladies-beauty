"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { studio, Notice, useData } from "./useStudio";
import { StudioLead, VisitBand } from "./StudioPages";
import { formatTime } from "../lib/salon";
export function Offers({ offers = [] }) {
  return offers.length ? (
    <div className="offergrid">
      {offers.map((o) => (
        <article className="panel" key={o.id}>
          <span className="eyebrow">SAVE {o.percent}%</span>
          <h3>{o.title}</h3>
          <p>{o.description}</p>
          <small>
            Until{" "}
            {new Intl.DateTimeFormat("en-GB", {
              dateStyle: "long",
              timeZone: "Europe/London",
            }).format(new Date(o.end))}
          </small>
          <p>
            <Link
              className="btn dark"
              href={
                "/book?offer=" +
                o.id +
                (o.serviceId ? "&service=" + o.serviceId : "")
              }
            >
              Book this offer
            </Link>
          </p>
        </article>
      ))}
    </div>
  ) : (
    <p>
      There are no current studio offers. You can choose a treatment from the
      regular menu.
    </p>
  );
}
export function OfferPage() {
  const { data } = useData();
  return (
    <>
      <StudioLead title="Studio offers" photo="lash-lift-finish" position="50% 40%">Seasonal appointments and offers from Claire’s treatment room in Hawkwood.</StudioLead>
      <section className="wrap section offer-menu"><h2>Current offers</h2>
        <Offers offers={data?.offers} />
        <Link className="textlink" href="/treatments">Browse the treatment menu</Link>
      </section>
      <VisitBand title="Give a treatment" href="/vouchers" label="Explore vouchers">Choose an LVL lash lift for a friend, or put an amount towards their next visit.</VisitBand>
    </>
  );
}
export function Member({ data, refresh }) {
  const [tab, pick] = useState("Profile"),
    [msg, notify] = useState(""),
    [on, setOn] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .getRegistration()
        .then((r) => r?.pushManager?.getSubscription())
        .then((s) => setOn(!!s))
        .catch(() => {});
  }, []);
  async function push() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window))
        throw Error(
          "This browser does not support push alerts. On iPhone, add the website to your Home Screen and open it from there.",
        );
      if (!on && (await Notification.requestPermission()) !== "granted")
        throw Error("Notifications are turned off in your browser.");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      let s = await reg.pushManager.getSubscription();
      if (on && s) {
        await studio("removeDevice", { endpoint: s.endpoint });
        await s.unsubscribe();
        setOn(false);
      } else {
        const r = await fetch("/api/studio?view=pushKey", {
          cache: "no-store",
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        const b64 = d.key.replace(/-/g, "+").replace(/_/g, "/");
        const key = Uint8Array.from(
          atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)),
          (c) => c.charCodeAt(0),
        );
        s =
          s ||
          (await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: key,
          }));
        await studio("device", { subscription: s.toJSON() });
        setOn(true);
      }
      notify("Browser notification preference saved.");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <div className="panel member">
      <div className="filterbar">
        {["Profile", "Notifications", "Offers"].map((t) => (
          <button
            key={t}
            className={"pill " + (t === tab ? "selected" : "")}
            onClick={() => {
              pick(t);
              notify("");
            }}
          >
            {t}
            {t === "Notifications" && data.notices?.some((n) => !n.read)
              ? " (" + data.notices.filter((n) => !n.read).length + ")"
              : ""}
          </button>
        ))}
      </div>
      <Notice>{msg}</Notice>
      {tab === "Profile" ? (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try {
              await studio("profile", {
                name: f.get("name"),
                phone: f.get("phone"),
                offerAlerts: f.has("alerts"),
              });
              notify("Your profile has been saved.");
              refresh();
            } catch (err) {
              notify(err.message);
            }
          }}
        >
          <h3>Your details</h3>
          <p>{data.user.email}</p>
          <label>
            Your name
            <input
              name="name"
              required
              maxLength={80}
              defaultValue={data.user.name}
            />
          </label>
          <label>
            Contact number
            <input
              name="phone"
              type="tel"
              maxLength={25}
              defaultValue={data.user.phone}
            />
          </label>
          <label className="check">
            <input
              name="alerts"
              type="checkbox"
              defaultChecked={data.user.offerAlerts}
            />{" "}
            Let me know when Claire adds a studio offer
          </label>
          <button className="btn outline">Save profile</button>
        </form>
      ) : tab === "Offers" ? (
        <Offers offers={data.offers} />
      ) : (
        <>
          <h3>Your notifications</h3>
          <div className="actions">
            <button className="btn outline" onClick={push}>
              {on ? "Turn off device alerts" : "Enable device alerts"}
            </button>
            {data.notices?.some((n) => !n.read) && (
              <button
                className="textbtn"
                onClick={async () => {
                  try {
                    await studio("notificationRead");
                    refresh();
                  } catch (e) {
                    notify(e.message);
                  }
                }}
              >
                Mark all as read
              </button>
            )}
          </div>
          {(data.notices || []).map((n) => (
            <div key={n.id} className="line">
              <div>
                <strong>{n.title}</strong>
                <p>{n.body}</p>
                <small>{formatTime(n.created)}</small>
              </div>
            </div>
          ))}
          {!data.notices?.length && (
            <p>Your appointment and payment updates will appear here.</p>
          )}
        </>
      )}
    </div>
  );
}
