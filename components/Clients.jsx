"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { studio, useData, Notice } from "./useStudio";
import { Intro } from "./Public";
import {
  initialServices,
  categories,
  formatTime,
  money,
  whatsapp,
} from "../lib/salon";
import Icon from "./Icon";
import { Member } from "./Member";
import Checkout from "./Checkout";
import TimePicker from "./TimePicker";
import { saveCalendar } from "../lib/calendar";
export function AccessForm({ kind = "login", next = "/account", onSuccess }) {
  const [mode, change] = useState(kind),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const owner = kind === "ownerLogin";
  useEffect(() => {
    if (!owner) return;
    let alive = true;
    fetch("/api/studio?view=ownerSetup", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (alive && d.setup) change("ownerSetup");
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [owner]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await studio(mode, Object.fromEntries(new FormData(e.currentTarget)));
      if (onSuccess) onSuccess();
      else
        location.assign(
          next.startsWith("/") && !next.startsWith("//") ? next : "/account",
        );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="panel">
      <h2>
        {mode === "ownerSetup"
          ? "Set up studio access"
          : mode === "ownerLogin"
            ? "Studio sign in"
            : mode === "signup"
              ? "Create an account"
              : "Welcome back"}
      </h2>
      {!owner && (
        <div className="switches">
          <button
            className={mode === "login" ? "selected" : ""}
            onClick={() => {
              change("login");
              setError("");
            }}
          >
            Sign in
          </button>
          <button
            className={mode === "signup" ? "selected" : ""}
            onClick={() => {
              change("signup");
              setError("");
            }}
          >
            Sign up
          </button>
        </div>
      )}
      <form onSubmit={submit} className="stack">
        {mode === "ownerSetup" && (
          <>
            <p>
              Open the project’s private diary store in Vercel and download
              studio/owner-setup.json. Enter its setup code below, then choose
              your studio email and password.
            </p>
            <label>
              Private setup code
              <input
                name="setupCode"
                type="password"
                autoComplete="off"
                maxLength="100"
                required
              />
            </label>
          </>
        )}

        {mode === "signup" && (
          <label>
            Your name
            <input required name="name" maxLength="80" autoComplete="name" />
          </label>
        )}
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength="254"
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={
              mode === "signup" || mode === "ownerSetup"
                ? "new-password"
                : "current-password"
            }
            minLength={10}
            maxLength={160}
            required
          />
          {mode === "signup" && <small>At least 10 characters.</small>}
        </label>
        <Notice>{error}</Notice>
        <button className="btn dark" disabled={busy}>
          {busy
            ? "Please wait"
            : mode === "ownerSetup"
              ? "Set up studio access"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
        </button>
      </form>
      {!owner && (
        <p>
          <a
            className="textlink"
            href={whatsapp(
              "Hi Claire, I need help with my online booking account",
            )}
          >
            Need help with your account?
          </a>
        </p>
      )}
    </div>
  );
}
export function Booking({ initial = "", repeatId = "", initialOffer = "" }) {
  const { data, refresh, error } = useData(),
    account = useData("account"),
    sv = data?.services || initialServices;
  const [selected, choose] = useState(initial),
    [slotId, pick] = useState(""),
    [step, go] = useState(initial ? 2 : 1),
    [query, search] = useState(""),
    [filter, setFilter] = useState("All"),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [done, finish] = useState(null);
  const [offerId, setOffer] = useState(initialOffer),
    eligible = (data?.offers || []).filter(
      (o) => !o.serviceId || o.serviceId === selected,
    ),
    offer = eligible.find((o) => o.id === offerId);
  const service = sv.find((s) => s.id === selected),
    slots = (data?.slots || [])
      .filter((s) => s.serviceId === selected)
      .sort((a, b) => a.start.localeCompare(b.start)),
    slot = slots.find((s) => s.id === slotId);
  useEffect(() => {
    if (data && selected && !sv.some((s) => s.id === selected)) {
      go(1);
      choose("");
    }
  }, [data, selected, sv]);
  function select(id) {
    choose(id);
    pick("");
    setMessage("");
    go(2);
  }
  async function book(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const f = new FormData(e.currentTarget);
      const r = await studio(repeatId ? "reschedule" : "book", {
        slotId,
        bookingId: repeatId,
        offerId: offer?.id || "",
        phone: f.get("phone"),
        consent: f.has("consent"),
      });
      finish(
        r.booking || {
          service: service.name,
          start: slot.start,
          price: slot.price,
          minutes: slot.minutes,
          id: repeatId,
          status: "confirmed",
        },
      );
      go(4);
      refresh();
      account.refresh();
    } catch (e) {
      setMessage(e.message);
      refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wrap section booking-page">
      <Intro
        kicker="THE BOOKING DIARY"
        title={repeatId ? "Move your appointment" : "Book an appointment"}
      >
        Choose your treatment and a time with Claire. All appointments are shown
        in UK time.
      </Intro>
      {step === 4 ? (
        <div className="panel success">
          <Icon name="check" size={38} />
          <h2>
            {repeatId ? "Your appointment has been moved" : "You’re booked in"}
          </h2>
          <p>
            {done.service} with Claire on {formatTime(done.start)}.
          </p>
          <p>{money(done.price)} for this visit.</p>
          <Checkout
            booking={done}
            methods={account.data?.providers || []}
            onPaid={() => {
              finish({ ...done, paidOnline: true });
              account.refresh();
              setMessage("Payment received.");
            }}
          />
          <Notice>{message}</Notice>
          <div className="actions">
            <Link className="btn dark" href="/account">
              Your appointments
            </Link>
            <button className="btn outline" onClick={() => saveCalendar(done)}>
              Add to calendar
            </button>
          </div>
        </div>
      ) : (
        <>
          <ol className="steps">
            {["Treatment", "Choose a time", "Your details"].map((s, i) => (
              <li key={s} aria-current={step === i + 1 ? "step" : undefined}>
                <button disabled={step < i + 1} onClick={() => go(i + 1)}>
                  {i + 1}
                  <span>{s}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="bookinggrid">
            <div className="panel">
              <Notice>{error || message}</Notice>
              {step === 1 ? (
                <>
                  <h2>Choose a treatment</h2>
                  {sv.some((s) => s.price == null) && (
                    <p>
                      If a price isn’t listed,{" "}
                      <a
                        className="textlink"
                        href={whatsapp(
                          "Hi Claire, could I ask about a treatment price?",
                        )}
                      >
                        ask Claire
                      </a>{" "}
                      before booking.
                    </p>
                  )}
                  <label className="stack">
                    Search treatments
                    <input
                      type="search"
                      placeholder="Lash lift, facial, waxing…"
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                  </label>
                  <div className="filterbar">
                    {["All", ...categories.map((c) => c.name)].map((n) => (
                      <button
                        key={n}
                        className={"pill " + (filter === n ? "selected" : "")}
                        onClick={() => setFilter(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="choices">
                    {sv
                      .filter(
                        (s) =>
                          (filter === "All" ||
                            s.category === filter.toLowerCase()) &&
                          s.name.toLowerCase().includes(query.toLowerCase()),
                      )
                      .map((s) => (
                        <button key={s.id} onClick={() => select(s.id)}>
                          <span>
                            <strong>{s.name}</strong>
                            {(s.minutes || s.price != null) && (
                              <small>
                                {[
                                  s.minutes ? s.minutes + " minutes" : null,
                                  s.price != null ? money(s.price) : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </small>
                            )}
                          </span>
                          <Icon name="next" />
                        </button>
                      ))}
                    {!sv.some(
                      (s) =>
                        (filter === "All" ||
                          s.category === filter.toLowerCase()) &&
                        s.name.toLowerCase().includes(query.toLowerCase()),
                    ) && <p>No treatments match your search.</p>}
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  <span className="eyebrow">WITH CLAIRE KELLY</span>
                  <h2>Choose a time</h2>
                  {!data && !error ? (
                    <p>Checking the diary…</p>
                  ) : !slots.length ? (
                    <div className="empty">
                      <Icon name="calendar" size={32} />
                      <h3>Ask Claire for a time</h3>
                      <p>
                        There are no online times listed for{" "}
                        {service?.name || "this treatment"}. Send Claire the
                        days that suit you and she can check her diary.
                      </p>
                      <a
                        className="btn dark"
                        href={whatsapp(
                          "Hi Claire, could you let me know your next available time for " +
                            (service?.name || "a treatment") +
                            " and the price please?",
                        )}
                      >
                        Ask about availability
                      </a>
                    </div>
                  ) : (
                    <TimePicker
                      slots={slots}
                      onChoose={(id) => {
                        pick(id);
                        go(3);
                      }}
                    />
                  )}
                  <button className="textbtn" onClick={() => go(1)}>
                    Change treatment
                  </button>
                </>
              ) : !slot ? (
                <>
                  <h2>This time has just changed</h2>
                  <button className="btn dark" onClick={() => go(2)}>
                    Choose another time
                  </button>
                </>
              ) : !account.data?.user ? (
                <>
                  <p>
                    Sign in or create an account to confirm and manage your
                    visit.
                  </p>
                  <AccessForm onSuccess={account.refresh} />
                </>
              ) : (
                <form className="stack" onSubmit={book}>
                  <h2>Review your visit</h2>
                  <p>
                    {service?.name} with Claire on{" "}
                    <strong>{formatTime(slot.start)}</strong>.
                  </p>
                  {!repeatId && eligible.length > 0 && (
                    <label>
                      Studio offer
                      <select
                        value={offer?.id || ""}
                        onChange={(e) => setOffer(e.target.value)}
                      >
                        <option value="">Regular price</option>
                        {eligible.map((o) => (
                          <option value={o.id} key={o.id}>
                            {o.title} · {o.percent}% off
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <p>
                    {repeatId
                      ? "Your original booking price is kept."
                      : money(
                          offer
                            ? Math.round(
                                (slot.price * (100 - offer.percent)) / 100,
                              )
                            : slot.price,
                        ) + " for this visit."}
                  </p>
                  <label>
                    Contact number
                    <input
                      type="tel"
                      name="phone"
                      defaultValue={account.data?.user?.phone || ""}
                      autoComplete="tel"
                      required={!repeatId}
                    />
                  </label>
                  <label className="check">
                    <input type="checkbox" name="consent" required />I have read
                    the booking policy and understand the studio asks for 24
                    hours’ notice for changes.
                  </label>
                  <Link className="textlink" href="/faqs" target="_blank">
                    Read the booking policy
                  </Link>
                  <button className="btn dark" disabled={busy}>
                    {busy
                      ? "Saving…"
                      : repeatId
                        ? "Confirm new time"
                        : "Confirm appointment"}
                  </button>
                </form>
              )}
            </div>
            <aside className="panel summary">
              <span className="eyebrow">YOUR VISIT</span>
              <h2>Appointment details</h2>
              <p>{service?.name || "Choose a treatment to get started."}</p>
              {service && (
                <>
                  <div className="line">
                    <span>Therapist</span>
                    <strong>Claire Kelly</strong>
                  </div>
                  <div className="line">
                    <span>Price</span>
                    <strong>{money(slot?.price ?? service.price)}</strong>
                  </div>
                  {slot && <p>{formatTime(slot.start)}</p>}
                </>
              )}
              <p>
                <Icon name="pin" size={16} /> Hawkwood, East Kilbride
              </p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
export function Account({ mode = "login" }) {
  const { data, refresh, error } = useData("account"),
    [msg, setMsg] = useState(""),
    [selected, pick] = useState(""),
    [busy, setBusy] = useState(false);
  async function act(name, b = {}) {
    setBusy(true);
    try {
      await studio(name, b);
      setMsg(
        name === "review"
          ? "Thank you. Claire can now read your review."
          : "Saved.",
      );
      pick("");
      refresh();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }
  const [history, view] = useState("Upcoming");
  const user = data?.user,
    visible = (data?.bookings || []).filter(
      (b) =>
        history === "All" ||
        (b.status === "confirmed" && Date.parse(b.start) > Date.now()) ===
          (history === "Upcoming"),
    );
  return (
    <div className="wrap section">
      <Intro
        kicker="YOUR ACCOUNT"
        title={
          user ? "Your appointments" : mode === "signup" ? "Sign up" : "Sign in"
        }
      >
        {user
          ? "Manage your studio appointments and book your next visit."
          : "Keep your bookings together and change a time when you need to."}
      </Intro>
      <Notice>{error || msg}</Notice>
      {!data && !error ? (
        <p>Opening your account…</p>
      ) : !user ? (
        <div className="accountwrap">
          <AccessForm kind={mode} onSuccess={refresh} />
          <div className="accountart">
            <img
              src="/media/instagram/studio-identity.webp"
              alt="Lush Ladies Beauty by Claire Kelly"
            />
          </div>
        </div>
      ) : (
        <>
          <div className="sectionhead">
            <h2>Hello {user.name.split(" ")[0]}</h2>
            <button
              className="textbtn"
              disabled={busy}
              onClick={() => act("logout")}
            >
              Sign out
            </button>
          </div>
          <Member data={data} refresh={refresh} />
          <h2>Appointments</h2>
          <div className="filterbar">
            {["Upcoming", "History", "All"].map((k) => (
              <button
                key={k}
                className={"pill " + (k === history ? "selected" : "")}
                onClick={() => view(k)}
              >
                {k}
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <div className="panel">
              <p>There are no appointments in this view.</p>
              <Link className="btn dark" href="/book">
                Choose a treatment
              </Link>
            </div>
          ) : (
            visible
              .slice()
              .sort((a, b) => b.start.localeCompare(a.start))
              .map((b) => (
                <article className="panel appointment" key={b.id}>
                  <span className="eyebrow">{b.status}</span>
                  <h3>{b.service}</h3>
                  <p>
                    {formatTime(b.start)} · {money(b.price)} · {b.payment}
                  </p>
                  <Checkout
                    booking={b}
                    methods={data.providers || []}
                    onPaid={refresh}
                  />
                  <div className="actions">
                    {b.status === "confirmed" && (
                      <>
                        <button
                          className="textbtn"
                          onClick={() => saveCalendar(b)}
                        >
                          Add to calendar
                        </button>
                        <Link
                          className="btn outline"
                          href={
                            "/book?service=" + b.serviceId + "&move=" + b.id
                          }
                        >
                          Change time
                        </Link>
                        <button className="textbtn" onClick={() => pick(b.id)}>
                          Cancel visit
                        </button>
                      </>
                    )}
                    <Link
                      className="textlink"
                      href={"/book?service=" + b.serviceId}
                    >
                      Book again
                    </Link>
                  </div>
                  {selected === b.id && (
                    <div className="notice">
                      Cancel this appointment?{" "}
                      <button
                        disabled={busy}
                        onClick={() => act("cancel", { bookingId: b.id })}
                      >
                        Yes, cancel
                      </button>{" "}
                      <button onClick={() => pick("")}>Keep appointment</button>
                    </div>
                  )}
                  {b.status === "completed" && (
                    <form
                      className="stack"
                      onSubmit={(e) => {
                        e.preventDefault();
                        act("review", {
                          bookingId: b.id,
                          text: new FormData(e.currentTarget).get("review"),
                        });
                      }}
                    >
                      <label>
                        Leave a review
                        <textarea
                          name="review"
                          required
                          minLength={8}
                          maxLength={1500}
                        />
                      </label>
                      <button className="btn outline" disabled={busy}>
                        Send review
                      </button>
                    </form>
                  )}
                </article>
              ))
          )}
        </>
      )}
    </div>
  );
}
