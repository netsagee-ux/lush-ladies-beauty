"use client";
import { useState } from "react";
import Link from "next/link";
import { categories, initialServices, whatsapp } from "../lib/salon";
import { StudioLead } from "./StudioPages";
import { useData } from "./useStudio";

export default function VisitRequest({ initial, initialOffer, moving }) {
  const { data } = useData();
  const services = (data?.services || initialServices).filter(
    (s) => s.active !== false,
  );
  const offer = data?.offers?.find((o) => o.id === initialOffer);
  const [choice, choose] = useState(null);
  const [days, setDays] = useState("");
  const selected = choice ?? offer?.serviceId ?? initial;
  const service = services.find((s) => s.id === selected);
  const applicable =
    offer && (!offer.serviceId || offer.serviceId === service?.id);
  const request = moving
    ? "Hi Claire, I’d like to change my appointment"
    : "Hi Claire, I’d like to book";
  const message =
    request +
    (service
      ? (moving ? " for " : " ") + service.name
      : moving
        ? ""
        : " a treatment") +
    (applicable ? " with the " + offer.title + " offer" : "") +
    "." +
    (days.trim()
      ? " My preferred days or times are " + days.trim() + "."
      : "") +
    " Could you confirm a time with me?";
  return (
    <>
      <StudioLead compact title={moving ? "Change your visit" : "Book a visit"}>
        Tell me what you’d like to book and when you’re free. I’ll get back to
        you on WhatsApp with the price and an appointment time.
      </StudioLead>
      <div className="wrap booking-spread">
        <form
          className="stack request-form"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.assign(whatsapp(message));
          }}
        >
          <h2>Your treatment</h2>
          {applicable && <p>Selected offer · {offer.title}</p>}
          <label>
            Treatment
            <select aria-label="Treatment"
              value={service?.id || ""}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">I’d like Claire’s advice</option>
              {categories.map((c) => (
                <optgroup key={c.slug} label={c.name}>
                  {services
                    .filter((s) => s.category === c.slug)
                    .map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            Preferred days or times <small>Optional</small>
            <input
              value={days}
              onChange={(e) => setDays(e.target.value)}
              maxLength={160}
              placeholder="e.g. Tuesday after 5 pm"
            />
          </label>
          <button className="btn dark">Continue to WhatsApp</button>
          <small>Your visit is booked once Claire confirms it with you.</small>
        </form>
        <aside className="visit-aside">
          <h2>Before you visit</h2>
          <p>
            For a first lash or brow tint, ask Claire about patch testing when
            you message.
          </p>
          <Link className="textlink" href="/contact">
            Opening hours and directions
          </Link>
        </aside>
      </div>
    </>
  );
}
