"use client";
import { useEffect, useRef, useState } from "react";
import { whatsapp, money } from "../lib/salon";

export default function GiftOrder() {
  const [kind, setKind] = useState("lash"),
    [delivery, setDelivery] = useState("email");
  const [recipient, setRecipient] = useState(""),
    [sender, setSender] = useState("");
  const [email, setEmail] = useState(""),
    [amount, setAmount] = useState("");
  const [config, setConfig] = useState(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const attempt = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/vouchers", { signal: controller.signal })
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => {});
    const session = new URLSearchParams(location.search).get("receipt");
    if (session) {
      fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session }),
        signal: controller.signal,
      })
        .then(async (r) => {
          const result = await r.json();
          setNotice(result.message || result.error);
        })
        .catch(() => {
          if (!controller.signal.aborted)
            setNotice(
              "Please contact Claire if you need to check your payment.",
            );
        });
    }
    return () => controller.abort();
  }, []);
  const lashPrice = config?.lashPrice;
  const online =
    delivery === "email" && config?.enabled && (kind === "credit" || lashPrice);
  const title = kind === "lash" ? "LVL lash lift" : "Studio gift voucher";
  async function order(e) {
    e.preventDefault();
    if (busy) return;
    const details = {
      kind,
      recipient: recipient.trim(),
      sender: sender.trim(),
      email: email.trim(),
      amount,
    };
    if (!online) {
      const gift =
        kind === "lash"
          ? "an LVL lash lift voucher"
          : "a £" + amount + " gift voucher";
      const method =
        delivery === "email"
          ? "Please send the voucher by email to " +
            details.email +
            " after payment."
          : "I’d like to collect it from the studio.";
      location.assign(
        whatsapp(
          "Hi Claire, I’d like to buy " +
            gift +
            " for " +
            details.recipient +
            " from " +
            details.sender +
            ". " +
            method +
            " Could you confirm the price and how to pay?",
        ),
      );
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const fingerprint = JSON.stringify(details);
      if (attempt.current?.fingerprint !== fingerprint)
        attempt.current = { fingerprint, id: crypto.randomUUID() };
      const response = await fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, id: attempt.current.id }),
      });
      const result = await response.json();
      if (!response.ok)
        throw Error(
          result.error || "Checkout is unavailable. Please message Claire.",
        );
      location.assign(result.url);
    } catch (error) {
      setNotice(error.message);
      setBusy(false);
    }
  }
  return (
    <div className="split top voucher-builder" id="voucher-order">
      <div className="voucherpreview">
        <img
          className="gift-backdrop"
          src="/media/instagram/studio-bed.webp"
          alt=""
        />
        <div className="giftcard">
          <img
            src="/media/instagram/signed-wordmark.png"
            alt="Lush Ladies Beauty"
          />
          <small>GIFT VOUCHER</small>
          <strong>
            {kind === "lash"
              ? "LVL lash lift"
              : amount
                ? "£" + amount
                : "Studio credit"}
          </strong>
          {recipient && <span>For {recipient}</span>}
          {sender && <span>From {sender}</span>}
        </div>
      </div>
      <form className="panel stack" onSubmit={order}>
        <h2>Make it personal</h2>
        <label>
          Voucher
          <select aria-label="Voucher" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="lash">
              LVL lash lift{lashPrice ? " · " + money(lashPrice) : ""}
            </option>
            <option value="credit">Choose a gift amount</option>
          </select>
        </label>
        {kind === "credit" && (
          <label>
            Amount in pounds
            <input
              type="number"
              min="1"
              max="1000"
              step=".01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
        )}
        <div className="gift-names">
          <label>
            Recipient’s name
            <input
              maxLength={70}
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </label>
          <label>
            From
            <input
              maxLength={70}
              required
              autoComplete="given-name"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
            />
          </label>
        </div>
        <label>
          Delivery
          <select aria-label="Delivery"
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
          >
            <option value="email">Email the voucher</option>
            <option value="collect">Collect from the studio</option>
          </select>
        </label>
        {delivery === "email" && (
          <label>
            Send voucher to this email
            <input
              type="email"
              maxLength={254}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Yours or your friend’s email"
            />
          </label>
        )}
        <p className="gift-how">
          {online
            ? "Pay securely by card. Your voucher code will be emailed after payment."
            : "Send your request to Claire on WhatsApp. She’ll confirm the price and payment details, then arrange " +
              (delivery === "email" ? "email delivery." : "collection.")}
        </p>
        <button className="btn dark" disabled={busy}>
          {busy
            ? "Opening checkout…"
            : online
              ? "Pay by card"
              : "Arrange on WhatsApp"}
        </button>
        {notice && (
          <p role="status">
            {notice}{" "}
            <a
              className="textlink"
              href={whatsapp(
                "Hi Claire, could you help me with my gift voucher?",
              )}
            >
              Contact Claire
            </a>
          </p>
        )}
      </form>
    </div>
  );
}
