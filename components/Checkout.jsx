"use client";
import { useEffect, useState, useRef } from "react";
import Script from "next/script";
import { loadStripe } from "@stripe/stripe-js/pure";
import { money } from "../lib/salon";
export default function Checkout({ booking, methods, onPaid }) {
  const [method, select] = useState(booking.paymentProvider || ""),
    [session, setSession] = useState(null),
    [msg, notify] = useState(""),
    [busy, wait] = useState(false),
    [sdk, setSdk] = useState(false);
  const mount = useRef(null),
    stripeRef = useRef(null),
    callback = useRef(onPaid);
  callback.current = onPaid;
  async function request(provider) {
    const res = await fetch("/api/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: booking.id, provider }),
    });
    const d = await res.json();
    if (!res.ok) throw Error(d.error);
    return d;
  }
  async function start(k) {
    wait(true);
    notify("");
    try {
      const d = await request(k);
      if (d.paid) {
        callback.current();
        return;
      }
      select(k);
      setSession(d);
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  async function reconcile() {
    try {
      const d = await request(method);
      if (d.paid) {
        notify("Payment received.");
        callback.current();
      } else
        notify(
          "Your payment has not been confirmed yet. You can check it again in your account.",
        );
    } catch (e) {
      notify(e.message);
    }
  }
  useEffect(() => {
    if (!session || method !== "stripe") return;
    let alive = true,
      element;
    loadStripe(session.publishableKey)
      .then((stripe) => {
        if (!alive) return;
        if (!stripe) throw Error();
        const elements = stripe.elements({
          clientSecret: session.clientSecret,
        });
        element = elements.create("payment");
        element.mount(mount.current);
        stripeRef.current = { stripe, elements };
      })
      .catch(() => {
        if (alive)
          notify("The card form could not load. Please check your connection.");
      });
    return () => {
      alive = false;
      element?.destroy();
      stripeRef.current = null;
    };
  }, [session, method]);
  useEffect(() => {
    if (!session || method !== "sumup" || !sdk) return;
    const widget = window.SumUpCard.mount({
      id: "sumup-" + booking.id,
      checkoutId: session.checkoutId,
      locale: "en-GB",
      onResponse: (type) => {
        if (type === "success") reconcile();
        else if (type === "error" || type === "fail")
          notify(
            "Payment could not be confirmed. Please check the details and try again.",
          );
      },
    });
    return () => widget?.unmount?.();
  }, [session, method, sdk]);
  async function pay(e) {
    e.preventDefault();
    if (!stripeRef.current) return;
    wait(true);
    notify("");
    try {
      const { stripe, elements } = stripeRef.current;
      const r = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: window.location.origin + "/account" },
        redirect: "if_required",
      });
      if (r.error) throw Error(r.error.message);
      await reconcile();
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  if (
    !methods.length ||
    booking.price < 30 ||
    booking.status !== "confirmed" ||
    booking.paidOnline ||
    ["Paid", "Deposit received"].includes(booking.payment)
  )
    return null;
  return (
    <section className="checkout">
      <h3>Pay for this appointment</h3>
      {!session && (
        <>
          <p>
            {money(booking.price)} due. Choose your payment provider to open the
            secure card form.
          </p>
          <div className="actions">
            {methods
              .filter(
                (k) =>
                  !booking.paymentProvider || booking.paymentProvider === k,
              )
              .map((k) => (
                <button
                  disabled={busy}
                  className="btn outline"
                  key={k}
                  onClick={() => start(k)}
                >
                  Pay with {k === "stripe" ? "Stripe" : "SumUp"}
                </button>
              ))}
          </div>
        </>
      )}
      {session && method === "stripe" && (
        <form className="stack" onSubmit={pay}>
          <div ref={mount} />
          <button className="btn dark" disabled={busy}>
            Pay {money(booking.price)}
          </button>
        </form>
      )}
      {session && method === "sumup" && (
        <>
          <Script
            src="https://gateway.sumup.com/gateway/ecom/card/v2/sdk.js"
            onReady={() => setSdk(true)}
            onError={() => notify("SumUp could not load. Please try again.")}
          />
          <div id={"sumup-" + booking.id} />
        </>
      )}
      {session && (
        <button className="textbtn" onClick={reconcile}>
          Check payment status
        </button>
      )}
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
