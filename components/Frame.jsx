"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useId } from "react";
import Icon from "./Icon";
import { facebook, whatsapp, phone } from "../lib/salon";
export function Wordmark() {
  const id = useId();
  return (
    <svg
      className="original-mark"
      viewBox="35 11 767 321"
      role="img"
      aria-label="Lush Ladies Beauty by Claire Kelly"
    >
      <defs>
        <filter id={id + "-ink"} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -4 0 0 3.74"
          />
        </filter>
        <mask
          id={id + "-mask"}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="842"
          height="376"
        >
          <image
            href="/media/wordmark.jpg"
            width="842"
            height="376"
            filter={"url(#" + id + "-ink)"}
          />
        </mask>
      </defs>
      <rect
        width="842"
        height="376"
        fill="currentColor"
        mask={"url(#" + id + "-mask)"}
      />
    </svg>
  );
}
export function Header() {
  const path = usePathname(),
    [open, setOpen] = useState(false),
    dialog = useRef(null);
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);
  useEffect(() => setOpen(false), [path]);
  const links = [
    ["Treatments", "/treatments"],
    ["Book an appointment", "/book"],
    ["Gallery", "/gallery"],
    ["Studio offers", "/offers"],
    ["Meet Claire", "/about"],
    ["Gift vouchers", "/vouchers"],
    ["Find the studio", "/contact"],
    ["Your account", "/account"],
  ];
  return (
    <>
      <header className="header solid">
        <div className="header-inner">
          <Link href="/" aria-label="Lush Ladies Beauty home">
            <Wordmark />
          </Link>
          <nav className="desktop-nav" aria-label="Studio navigation">
            <Link href="/treatments">Treatments</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/about">Meet Claire</Link>
          </nav>
          <div className="header-actions">
            <Link className="navbook" href="/book">
              Book online <Icon name="arrow" size={15} />
            </Link>
            <Link className="round" href="/account" aria-label="Your account">
              <Icon name="user" />
            </Link>
            <button
              className="round"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="studio-navigation"
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <dialog
        id="studio-navigation"
        className="navdialog"
        aria-label="Studio menu"
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
      >
        <div className="navhead">
          <Wordmark />
          <button
            className="round"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav>
          {links.map(([n, h]) => (
            <Link href={h} key={h} onClick={() => setOpen(false)}>
              {n}
              <Icon name="next" />
            </Link>
          ))}
        </nav>
      </dialog>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="footgrid">
        <div>
          <Link href="/">
            <Wordmark />
          </Link>
          <p>
            Beauty appointments with Claire Kelly
            <br />
            Hawkwood, East Kilbride
          </p>
        </div>
        <div>
          <h3>At the studio</h3>
          <Link href="/treatments">Treatments</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/about">Meet Claire</Link>
          <Link href="/vouchers">Gift vouchers</Link>
          <Link href="/offers">Studio offers</Link>
        </div>
        <div>
          <h3>Your visit</h3>
          <Link href="/book">Book an appointment</Link>
          <Link href="/account">Your appointments</Link>
          <Link href="/contact">Opening hours</Link>
          <Link href="/faqs">Questions and policies</Link>
        </div>
        <div>
          <h3>Get in touch</h3>
          <a href={"tel:+447738954200"}>{phone}</a>
          <a href={whatsapp()}>Message Claire</a>
          <a href={facebook}>Facebook</a>
        </div>
      </div>
      <div className="footlast">
        <span>Lush Ladies Beauty by Claire Kelly</span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/dashboard">Studio sign in</Link>
        </div>
      </div>
    </footer>
  );
}
