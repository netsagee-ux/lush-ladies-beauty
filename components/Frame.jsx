"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useId } from "react";
import Icon from "./Icon";
import SocialLinks from "./SocialLinks";
import { whatsapp, phone } from "../lib/salon";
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
        <mask id={id + "-mask"} maskUnits="userSpaceOnUse" x="35" y="11" width="767" height="321">
          <image href="/media/instagram/signed-wordmark.png" x="35" y="11" width="767" height="321" />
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
    home = path === "/",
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
      <header className={"header " + (home ? "over" : "solid")}>
        <div className="header-inner">
          <Link href="/" aria-label="Lush Ladies Beauty home">
            <Wordmark />
          </Link>
          <div className="header-actions">
            <Link className="navbook" href="/book">
              Book a visit <Icon name="arrow" size={15} />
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
        className="navdialog"
        id="studio-navigation"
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
        <SocialLinks />
      </dialog>
    </>
  );
}
export function Footer() {
  return (
    <footer id="site-footer" className="studio-footer">
      <div className="wrap">
        <div className="footer-layout">
          <div className="footer-identity">
            <Link href="/" aria-label="Lush Ladies Beauty home"><Wordmark /></Link>
            <p>Beauty appointments with Claire Kelly</p>
            <Link className="footer-location" href="/contact">
              <Icon name="pin" size={16} /> Hawkwood, East Kilbride
            </Link>
          </div>
          <nav className="footer-column" aria-labelledby="footer-studio">
            <h2 id="footer-studio">At the studio</h2>
            <Link href="/treatments">Treatments</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/about">Meet Claire</Link>
            <Link href="/vouchers">Gift vouchers</Link>
            <Link href="/offers">Studio offers</Link>
          </nav>
          <nav className="footer-column" aria-labelledby="footer-visit">
            <h2 id="footer-visit">Your visit</h2>
            <Link href="/book">Book an appointment</Link>
            <Link href="/account">Customer accounts</Link>
            <Link href="/contact">Opening hours</Link>
            <Link href="/faqs">Questions and policies</Link>
          </nav>
          <div className="footer-column footer-contact">
            <h2>Get in touch</h2>
            <a className="footer-phone" href="tel:+447738954200">{phone}</a>
            <a className="footer-message" href={whatsapp()}>Message Claire <Icon name="arrow" size={14} /></a>
            <SocialLinks />
          </div>
        </div>
        <div className="footer-base">
          <span>Lush Ladies Beauty by Claire Kelly</span>
          <div className="footer-legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/dashboard">Studio sign in</Link>
          </div>
          <span className="footer-credit">Developed by <a href="https://melostech.co/" target="_blank" rel="noopener noreferrer">Melos Technologies LLC<Icon name="arrow" size={13} /></a></span>
        </div>
      </div>
    </footer>
  );
}
