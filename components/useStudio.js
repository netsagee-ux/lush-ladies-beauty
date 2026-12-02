"use client";
import { useEffect, useState, useCallback } from "react";
export async function studio(action, values = {}) {
  const res = await fetch("/api/studio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, action }),
  });
  const d = await res.json();
  if (!res.ok) throw new Error(d.error || "Please try again.");
  return d;
}
export function useData(view = "public") {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);
  useEffect(() => {
    const c = new AbortController();
    async function read() {
      try {
        const r = await fetch("/api/studio?view=" + view, {
          cache: "no-store",
          signal: c.signal,
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        setData(d);
        setError("");
      } catch (e) {
        if (!c.signal.aborted) setError(e.message);
      }
    }
    read();
    const timer = view === "public" ? setInterval(read, 30000) : null;
    return () => {
      c.abort();
      clearInterval(timer);
    };
  }, [view, tick]);
  return { data, error, refresh };
}
export function Notice({ children }) {
  return children ? (
    <p className="notice" role="status">
      {children}
    </p>
  ) : null;
}
