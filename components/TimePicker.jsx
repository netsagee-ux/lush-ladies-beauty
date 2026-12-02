"use client";
import { useState } from "react";
import Icon from "./Icon";
import { money } from "../lib/salon";
const uk = (iso, opts) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    ...opts,
  }).format(new Date(iso));
export default function TimePicker({ slots, onChoose }) {
  const [active, choose] = useState("");
  const keys = [
      ...new Set(slots.map((s) => uk(s.start, { dateStyle: "full" }))),
    ],
    day = keys.includes(active) ? active : keys[0];
  return (
    <>
      <div className="daystrip" aria-label="Available dates">
        {keys.map((k) => (
          <button
            key={k}
            className={"pill " + (k === day ? "selected" : "")}
            onClick={() => choose(k)}
          >
            {k.split(",").slice(0, 2).join(",")}
          </button>
        ))}
      </div>
      <h3>{day}</h3>
      <div className="choices">
        {slots
          .filter((s) => uk(s.start, { dateStyle: "full" }) === day)
          .map((s) => (
            <button key={s.id} onClick={() => onChoose(s.id)}>
              <span>
                <strong>
                  {uk(s.start, { hour: "2-digit", minute: "2-digit" })}
                </strong>
                <small>
                  {s.minutes} minutes · {money(s.price)}
                </small>
              </span>
              <Icon name="next" />
            </button>
          ))}
      </div>
    </>
  );
}
