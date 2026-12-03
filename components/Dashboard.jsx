"use client";
import { voucherMessage } from "../lib/voucher-mail";
import { useState } from "react";
import PaymentSettings from "./PaymentSettings";
import { AccessForm } from "./Clients";
import { Intro } from "./Public";
import { studio, useData, Notice } from "./useStudio";
import { initialServices, categories, formatTime, money } from "../lib/salon";
import Icon from "./Icon";
const tabs = [
  "Appointments",
  "Availability",
  "Treatments",
  "Gift vouchers",
  "Gallery and reviews",
  "Offers",
  "Payments",
];
const blank = () => ({
  services: structuredClone(initialServices),
  slots: [],
  bookings: [],
  vouchers: [],
  offers: [],
  gallery: [],
  reviews: [],
  banner: "",
});
function ukDatetime(val) {
  const t = new Date(val + "Z").getTime();
  if (!Number.isFinite(t)) throw Error("Choose a date and time.");
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    timeZoneName: "shortOffset",
    hour: "2-digit",
  });
  const offset = fmt
    .formatToParts(new Date(t))
    .find((x) => x.type === "timeZoneName").value;
  return new Date(t - (/\+1/.test(offset) ? 3600000 : 0)).toISOString();
}
function demoAction(d, action, b) {
  if (action === "offer") {
    d.offers.push({ ...b, id: crypto.randomUUID(), active: true });
  }
  if (action === "endOffer") {
    const o = d.offers.find((x) => x.id === b.id);
    if (o) o.active = false;
  }
  if (action === "service") {
    const data = {
      ...b,
      id: b.id || crypto.randomUUID(),
      price: b.price === "" ? null : Math.round(Number(b.price) * 100),
      minutes: b.minutes === "" ? null : Number(b.minutes),
    };
    const existing = d.services.find((s) => s.id === data.id);
    if (existing) Object.assign(existing, data);
    else d.services.push(data);
  }
  if (action === "slot") {
    const svc = d.services.find((s) => s.id === b.serviceId);
    if (!svc?.minutes || svc.price == null)
      throw Error("Set the price and duration in Treatments first.");
    const t = Date.parse(b.start);
    if (t <= Date.now()) throw Error("Choose a future time.");
    if (
      d.slots.some(
        (s) =>
          s.open &&
          Date.parse(s.start) < t + svc.minutes * 60000 &&
          t < Date.parse(s.start) + s.minutes * 60000,
      )
    )
      throw Error("This time overlaps another slot.");
    d.slots.push({
      ...b,
      id: crypto.randomUUID(),
      open: true,
      price: svc.price,
      minutes: svc.minutes,
    });
  }
  if (action === "closeSlot")
    d.slots.find((s) => s.id === b.slotId).open = false;
  if (action === "voucher") {
    const p = Math.round(Number(b.amount) * 100);
    d.vouchers.push({
      code: crypto.randomUUID().slice(0, 8).toUpperCase(),
      amount: p,
      balance: p,
      recipient: b.recipient, sender:b.sender, email:b.email, kind:b.kind,
    });
  }
  if (action === "redeem") {
    const v = d.vouchers.find((v) => v.code === b.code.toUpperCase()),
      n = Math.round(Number(b.amount) * 100);
    if (!v || n > v.balance || n <= 0)
      throw Error("Check the code and balance.");
    v.balance -= n;
  }
  if (action === "banner") d.banner = b.text;
  if (action === "gallery") {
    const url = new URL(b.url);
    if (url.protocol !== "https:") throw Error("Enter an HTTPS photo address.");
    d.gallery.push({
      id: crypto.randomUUID(),
      src: url.href,
      caption: b.title,
    });
  }
  if (action === "removePhoto")
    d.gallery = d.gallery.filter((x) => x.id !== b.id);
  return d;
}
export default function Dashboard({ preview = false }) {
  const auth = useData("account"),
    [demo, setDemo] = useState(blank);
  if (preview)
    return (
      <Desk
        data={demo}
        preview
        run={async (a, b) => setDemo(demoAction(structuredClone(demo), a, b))}
      />
    );
  if (!auth.data && !auth.error)
    return (
      <div className="wrap section">
        <p>Opening the studio diary…</p>
      </div>
    );
  if (auth.data?.user?.role !== "owner")
    return (
      <div className="wrap section">
        <Intro kicker="STUDIO ACCESS" title="The studio diary">
          Manage appointments, treatment prices and gift vouchers.
        </Intro>
        <div className="accountwrap">
          <AccessForm kind="ownerLogin" onSuccess={auth.refresh} />
          <div className="panel warm">
            <Icon name="grid" size={32} />
            <h2>Explore the dashboard</h2>
            <p>
              Try adding a treatment or releasing a time in a separate sample
              diary.
            </p>
            <a className="btn outline" href="/dashboard/preview">
              Open sample diary
            </a>
          </div>
        </div>
      </div>
    );
  return <Live onExit={auth.refresh} />;
}
function Live({ onExit }) {
  const { data, refresh, error } = useData("dashboard");
  return data ? (
    <Desk
      data={data}
      refresh={refresh}
      onExit={async () => {
        await studio("logout");
        onExit();
      }}
      run={async (a, b) => {
        await studio(a, b);
        refresh();
      }}
    />
  ) : (
    <div className="wrap section">
      <p>{error || "Opening your diary…"}</p>
    </div>
  );
}
function Desk({ data, run, preview = false, onExit, refresh }) {
  const [tab, pick] = useState(tabs[0]),
    [msg, notify] = useState(""),
    [busy, wait] = useState(false),
    [selected, sel] = useState(null);
  async function save(action, values, form) {
    notify("");
    wait(true);
    try {
      await run(action, values);
      notify(
        preview ? "Saved in this sample diary." : "Saved to the studio diary.",
      );
      form?.reset();
      if (action === "service") sel(null);
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  const form =
    (action, convert = (x) => x) =>
    (e) => {
      e.preventDefault();
      const el = e.currentTarget;
      try {
        save(action, convert(Object.fromEntries(new FormData(el))), el);
      } catch (e) {
        notify(e.message);
      }
    };
  const bookings = data.bookings.toSorted((a, b) =>
      a.start.localeCompare(b.start),
    ),
    slots = data.slots
      .filter((s) => s.open && Date.parse(s.start) > Date.now())
      .toSorted((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="wrap section desk">
      <div className="sectionhead">
        <Intro
          kicker={preview ? "SAMPLE DIARY" : "STUDIO DASHBOARD"}
          title="The studio diary"
        >
          {preview
            ? "Changes stay in this tab until you leave. The live salon diary is separate."
            : "Your appointments, availability and treatments in one place."}
        </Intro>
        {!preview && (
          <button className="textbtn" onClick={onExit}>
            Sign out
          </button>
        )}
      </div>
      <div className="stats">
        {[
          [
            "Upcoming visits",
            bookings.filter(
              (x) =>
                x.status === "confirmed" && Date.parse(x.start) > Date.now(),
            ).length,
          ],
          [
            "Available times",
            slots.filter(
              (s) =>
                !bookings.some(
                  (b) => b.slotId === s.id && b.status === "confirmed",
                ),
            ).length,
          ],
          ["Active treatments", data.services.filter((s) => s.active).length],
        ].map(([n, v]) => (
          <div key={n}>
            <span>{n}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="desklayout">
        <nav className="deskmenu" aria-label="Studio sections">
          {tabs.map((t) => (
            <button
              key={t}
              className={tab === t ? "selected" : ""}
              onClick={() => {
                pick(t);
                notify("");
                sel(null);
              }}
            >
              {t}
            </button>
          ))}
        </nav>
        <div className="panel deskbody">
          <Notice>{msg}</Notice>
          {tab === "Payments" && (
            <PaymentSettings
              providers={data.providers}
              preview={preview}
              refresh={refresh}
            />
          )}
          {tab === "Offers" && (
            <>
              <h2>Studio offers</h2>
              <form
                className="stack"
                onSubmit={form("offer", (v) => ({
                  ...v,
                  start: ukDatetime(v.start),
                  end: ukDatetime(v.end),
                }))}
              >
                <label>
                  Offer name
                  <input name="title" required maxLength={80} />
                </label>
                <label>
                  Details
                  <textarea name="description" required maxLength={280} />
                </label>
                <label>
                  Discount percentage
                  <input
                    type="number"
                    name="percent"
                    min={1}
                    max={100}
                    required
                  />
                </label>
                <label>
                  Treatment
                  <select name="serviceId">
                    <option value="">All treatments</option>
                    {data.services
                      .filter((s) => s.active)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Starts in UK time
                  <input name="start" type="datetime-local" required />
                </label>
                <label>
                  Ends in UK time
                  <input name="end" type="datetime-local" required />
                </label>
                <button className="btn dark" disabled={busy}>
                  Publish offer
                </button>
              </form>
              {(data.offers || []).map((o) => (
                <div className="line" key={o.id}>
                  <span>
                    {o.title}
                    <small>{o.percent}% off</small>
                  </span>
                  {o.active ? (
                    <button
                      className="textbtn"
                      onClick={() => save("endOffer", { id: o.id })}
                    >
                      End offer
                    </button>
                  ) : (
                    <small>Ended</small>
                  )}
                </div>
              ))}
            </>
          )}
          {tab === "Appointments" && (
            <>
              <h2>Appointments</h2>
              {!bookings.length && (
                <div className="empty">
                  <Icon name="calendar" />
                  <h3>Your diary is clear</h3>
                  <p>
                    When a client books a time, their visit will appear here.
                  </p>
                  <button
                    className="btn outline"
                    onClick={() => pick("Availability")}
                  >
                    Manage availability
                  </button>
                </div>
              )}
              {bookings.map((b) => (
                <details className="record" key={b.id}>
                  <summary>
                    {formatTime(b.start)} · {b.name}
                  </summary>
                  <p>
                    {b.service} · {b.status} · {money(b.price)}
                  </p>
                  <p>
                    {b.email} · {b.phone}
                  </p>
                  <form
                    className="stack"
                    onSubmit={form("visit", (v) => ({
                      ...v,
                      bookingId: b.id,
                      complete: v.complete === "on",
                    }))}
                  >
                    <label>
                      Studio note
                      <textarea
                        name="note"
                        defaultValue={b.privateNote || ""}
                        maxLength="1200"
                      />
                    </label>
                    <label>
                      Patch test
                      <select
                        name="patchTest"
                        defaultValue={b.patchTest || "Not recorded"}
                      >
                        {["Not recorded", "To arrange", "Recorded"].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Payment
                      <select name="payment" defaultValue={b.payment}>
                        {["Due at the studio", "Deposit received", "Paid"].map(
                          (x) => (
                            <option key={x}>{x}</option>
                          ),
                        )}
                      </select>
                    </label>
                    <label className="check">
                      <input type="checkbox" name="complete" /> Mark visit
                      completed
                    </label>
                    <button disabled={busy} className="btn dark">
                      Save visit
                    </button>
                  </form>
                  {b.status === "confirmed" && (
                    <>
                      <form
                        className="stack"
                        onSubmit={form("reschedule", (v) => ({
                          ...v,
                          bookingId: b.id,
                        }))}
                      >
                        <label>
                          Move to another time
                          <select name="slotId" required defaultValue="">
                            <option value="" disabled>
                              Select a time
                            </option>
                            {slots
                              .filter(
                                (s) =>
                                  s.serviceId === b.serviceId &&
                                  !bookings.some(
                                    (x) =>
                                      x.slotId === s.id &&
                                      x.status === "confirmed",
                                  ),
                              )
                              .map((s) => (
                                <option value={s.id} key={s.id}>
                                  {formatTime(s.start)}
                                </option>
                              ))}
                          </select>
                        </label>
                        <button disabled={busy} className="btn outline">
                          Move visit
                        </button>
                      </form>
                      <button
                        className="textbtn"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm("Cancel this appointment?"))
                            save("cancel", { bookingId: b.id });
                        }}
                      >
                        Cancel appointment
                      </button>
                    </>
                  )}
                </details>
              ))}
            </>
          )}
          {tab === "Availability" && (
            <>
              <h2>Release an appointment</h2>
              <p>
                Publish individual times around breaks, holidays and
                appointments already in Claire’s diary.
              </p>
              <form
                className="stack"
                onSubmit={form("slot", (v) => ({
                  ...v,
                  start: ukDatetime(v.start),
                }))}
              >
                <label>
                  Treatment
                  <select name="serviceId">
                    {data.services
                      .filter((s) => s.active)
                      .map((s) => (
                        <option value={s.id} key={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Date and start time in the UK
                  <input name="start" type="datetime-local" required />
                </label>
                <button disabled={busy} className="btn dark">
                  Release time
                </button>
              </form>
              <h3>Released times</h3>
              {!slots.length && <p>No future times released.</p>}
              {slots.map((s) => (
                <div className="line" key={s.id}>
                  <span>
                    {formatTime(s.start)}
                    <small>
                      {data.services.find((x) => x.id === s.serviceId)?.name}
                    </small>
                  </span>
                  <button
                    disabled={busy}
                    className="textbtn"
                    onClick={() => save("closeSlot", { slotId: s.id })}
                  >
                    Close time
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === "Treatments" && (
            <>
              <div className="sectionhead">
                <h2>Treatments</h2>
                <button
                  className="btn outline"
                  onClick={() =>
                    sel({ id: "", name: "", category: "lashes", active: true })
                  }
                >
                  Add treatment
                </button>
              </div>
              {selected ? (
                <form
                  className="stack"
                  key={selected.id}
                  onSubmit={form("service", (v) => ({
                    ...v,
                    id: selected.id,
                    active: v.active === "on",
                  }))}
                >
                  <label>
                    Treatment name
                    <input
                      name="name"
                      defaultValue={selected.name}
                      required
                      maxLength={100}
                    />
                  </label>
                  <label>
                    Category
                    <select name="category" defaultValue={selected.category}>
                      {categories.map((c) => (
                        <option value={c.slug} key={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Price in pounds
                    <input
                      name="price"
                      type="number"
                      min="0"
                      max="10000"
                      step=".01"
                      defaultValue={
                        selected.price == null ? "" : selected.price / 100
                      }
                    />
                  </label>
                  <label>
                    Duration in minutes
                    <input
                      name="minutes"
                      type="number"
                      min="5"
                      max="600"
                      defaultValue={selected.minutes || ""}
                    />
                  </label>
                  <label className="check">
                    <input
                      name="active"
                      type="checkbox"
                      defaultChecked={selected.active}
                    />{" "}
                    Show on the website
                  </label>
                  <div className="actions">
                    <button disabled={busy} className="btn dark">
                      Save treatment
                    </button>
                    <button
                      type="button"
                      className="textbtn"
                      onClick={() => sel(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                data.services.map((s) => (
                  <div className="line" key={s.id}>
                    <span>
                      {s.name}
                      <small>
                        {s.active ? money(s.price) : "Hidden"}
                        {s.minutes ? " · " + s.minutes + " minutes" : ""}
                      </small>
                    </span>
                    <button className="textbtn" onClick={() => sel(s)}>
                      Edit
                    </button>
                  </div>
                ))
              )}
            </>
          )}
          {tab === "Gift vouchers" && (
            <>
              <h2>Gift vouchers</h2>
              <form className="stack" onSubmit={form("voucher")}>
                <label>
                  Recipient’s name
                  <input name="recipient" required maxLength={80} />
                </label>
                <label>Voucher type<select name="kind"><option value="credit">Studio credit</option><option value="lash">LVL lash lift</option></select></label>
                <label>Gift from<input name="sender" maxLength={70} /></label>
                <label>Delivery email (optional)<input type="email" name="email" maxLength={254} /></label>
                <label>
                  Amount received in pounds
                  <input
                    name="amount"
                    type="number"
                    min=".01"
                    max="1000"
                    step=".01"
                    required
                  />
                </label>
                <button disabled={busy} className="btn dark">
                  Issue voucher
                </button>
              </form>
              <h3>Redeem a voucher</h3>
              <form className="stack" onSubmit={form("redeem")}>
                <label>
                  Voucher code
                  <input name="code" required />
                </label>
                <label>
                  Amount to use in pounds
                  <input
                    name="amount"
                    type="number"
                    min=".01"
                    step=".01"
                    required
                  />
                </label>
                <button disabled={busy} className="btn outline">
                  Redeem amount
                </button>
              </form>
              {data.vouchers.map((v) => (
                <div className="line" key={v.code}>
                  <span>
                    {v.recipient}
                    <small>{v.code}</small>
                    {v.email && <a className="textlink" href={"mailto:" + encodeURIComponent(v.email) + "?subject=" + encodeURIComponent("Your Lush Ladies Beauty gift voucher") + "&body=" + encodeURIComponent(voucherMessage(v))}>{v.emailAccepted ? "Open email copy" : "Prepare voucher email"}</a>}
                  </span>
                  <strong>{money(v.balance)} left</strong>
                </div>
              ))}
            </>
          )}
          {tab === "Gallery and reviews" && (
            <>
              <h2>Studio updates</h2>
              <form className="stack" onSubmit={form("banner")}>
                <label>
                  Homepage announcement
                  <input
                    name="text"
                    maxLength={160}
                    defaultValue={data.banner}
                  />
                </label>
                <button className="btn dark" disabled={busy}>
                  Save announcement
                </button>
              </form>
              <h3>Add a gallery photograph</h3>
              <form
                className="stack"
                onSubmit={form("gallery", (v) => ({
                  ...v,
                  consent: v.consent === "on",
                }))}
              >
                <label>
                  Original image URL
                  <input
                    type="url"
                    name="url"
                    placeholder="https://"
                    required
                  />
                </label>
                <label>
                  Caption
                  <input name="title" required maxLength={100} />
                </label>
                <label>
                  Category
                  <select name="category">
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input name="consent" type="checkbox" required /> I have
                  permission to publish this photograph.
                </label>
                <button className="btn outline" disabled={busy}>
                  Add photograph
                </button>
              </form>
              {data.gallery.map((g) => (
                <div className="line" key={g.id}>
                  {g.caption}
                  <button
                    className="textbtn"
                    onClick={() => save("removePhoto", { id: g.id })}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <h3>Client reviews</h3>
              {!data.reviews.length && (
                <p>Reviews from completed appointments will appear here.</p>
              )}
              {data.reviews.map((r) => (
                <div key={r.id}>
                  <p>
                    {r.name}: {r.text}
                  </p>
                  <button
                    className="textbtn"
                    onClick={() =>
                      save("moderate", { id: r.id, publish: !r.published })
                    }
                  >
                    {r.published ? "Hide" : "Publish"}
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
