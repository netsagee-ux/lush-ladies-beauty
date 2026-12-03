"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import Icon from "./Icon";
import SocialLinks, { SocialLink } from "./SocialLinks";
import {
  categories,
  initialServices,
  whatsapp,
  phone,
  days,
  instagram,
  questions,
  money,
} from "../lib/salon";
import { useData } from "./useStudio";
const studioImages = "/media/instagram/";
const slides = [
  { photo: "pink-biab", alt: "A fresh soft pink BIAB manicure photographed by Claire", position: "54% 48%" },
  { photo: "lash-lift-profile", alt: "Lashes lifted and tinted at Claire’s studio", position: "52% 36%" },
  { photo: "brow-lamination-detail", alt: "Freshly laminated brows with a dark brown tint", position: "50% 48%" },
];
const workSamples = [
  { slug: "brows", title: "A brow appointment", caption: "Brushed up brows", src: "brow-lamination" },
  { slug: "lashes", title: "An LVL lash lift", caption: "The finished lashes", src: "lvl-lashes" },
  { slug: "skin", title: "A BioRePeel facial", caption: "In the treatment room", src: "biorepeel-treatment" },
  { slug: "nails", title: "Soft pink BIAB", caption: "A soft pink gel finish", src: "pink-biab" },
];
const instagramReel = instagram + "reel/DUoEYu-jDu3/";
function Photo({
  src,
  alt = "",
  sizes = "(max-width: 700px) 95vw, 45vw",
  position,
  priority = false,
  artwork = false,
}) {
  return src?.startsWith("/media/") ? (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      className={artwork ? "instagram-artwork" : undefined}
      style={{ objectFit: "cover", objectPosition: position || "center" }}
      quality={85}
    />
  ) : (
    <img src={src} alt={alt} loading="lazy" />
  );
}
export function Hero() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function sync() {
      window.clearInterval(timer);
      if (preference.matches) setActive(0);
      if (!preference.matches && !document.hidden) {
        timer = window.setInterval(
          () => setActive((i) => (i + 1) % slides.length),
          8000,
        );
      }
    }
    sync();
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const slide = slides[active];
  return (
    <section className="hero moving" aria-label="Lush Ladies Beauty">
      <div className="hero-photo" key={slide.photo}>
        <Photo
          src={studioImages + slide.photo + ".webp"}
          alt={slide.alt}
          sizes="100vw"
          priority={active === 0}
          position={slide.position}
        />
      </div>
      <div className="scrim" />
      <div className="glow glowone" />
      <div className="glow glowtwo" />
      <div className="hero-inner">
        <div className="place">Hawkwood, East Kilbride</div>
        <h1>
          LUSH LADIES<span className="sr-only"> Beauty</span>
        </h1>
        <p>
          I’m Claire Kelly. I do lashes, brows, nails, waxing and facials here
          in Hawkwood. Book a time online or drop me a message if that’s easier.
        </p>
        <div className="actions">
          <Link className="btn light" href="/book">
            Book a visit
          </Link>
          <a
            className="btn glass"
            href={whatsapp("Hi Claire, could I book an appointment?")}
          >
            Message Claire
          </a>
        </div>
      </div>
    </section>
  );
}
function Matches({ photos, group }) {
  return photos.find((x) => x.category?.toLowerCase() === group)?.src;
}
function imageFor(slug, photos) {
  const known = {
    skin: studioImages + "biorepeel-treatment.webp",
    brows: studioImages + "brow-lamination.webp",
    lashes: studioImages + "lvl-lashes.webp",
    nails: studioImages + "pink-biab.webp",
    waxing: Matches({ photos, group: "waxing" }),
  };
  return known[slug];
}
export function FAQ({ full = false }) {
  return (
    <div className="faqs">
      {questions.slice(0, full ? 99 : 4).map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Icon name="plus" size={18} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
const treatmentLinks = [
  ...categories.map((c) => ({ label: c.name, href: "/treatments/" + c.slug })),
  { label: "Gift vouchers", href: "/vouchers" },
];

function MotionStrip({ variant, label, items, renderLink }) {
  return (
    <div className={"motion-strip " + variant} role="group" aria-label={label}>
      <div className="motion-window">
        <div className="motion-track">
          {[false, true].map((duplicate) => (
            <div
              key={String(duplicate)}
              className="motion-set"
              aria-hidden={duplicate || undefined}
            >
              {items.map((item) => renderLink(item, duplicate))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TreatmentRail({ moving = false }) {
  if (moving)
    return (
      <nav aria-label="Treatment categories">
        <MotionStrip
          variant="names-strip"
          label="treatment names"
          items={treatmentLinks}
          renderLink={(item, duplicate) => (
            <Link
              key={item.href}
              href={item.href}
              tabIndex={duplicate ? -1 : undefined}
              prefetch={false}
            >
              {item.label}
            </Link>
          )}
        />
      </nav>
    );
  return (
    <nav className="rail" aria-label="Treatment categories">
      {categories.map((c) => (
        <Link href={"/treatments/" + c.slug} key={c.slug}>
          {c.name}
        </Link>
      ))}
      <Link href="/vouchers">Gift vouchers</Link>
    </nav>
  );
}
function Card({ c, photos }) {
  const src = imageFor(c.slug, photos);
  return (
    <Link
      href={"/treatments/" + c.slug}
      className={
        "treatcard " + (src ? "has-photo" : "type-card tone-" + c.slug)
      }
    >
      {src ? (
        <Photo
          src={src}
          alt={"Claire’s " + c.name.toLowerCase() + " work"}
          sizes="(max-width: 700px) 78vw, 29vw"
        />
      ) : (
        <div className="card-art" aria-hidden="true">
          <span />
        </div>
      )}
      <div className="cardcap">
        <span>{c.heading}</span>
        <span className="smallround">
          <Icon name="next" size={16} />
        </span>
      </div>
    </Link>
  );
}
export function GalleryGrid({ photos, limit }) {
  const { data } = useData(),
    all = [...photos, ...(data?.gallery || [])],
    filters = ["All", ...new Set(all.map((x) => x.category))],
    [filter, setFilter] = useState("All"),
    [active, select] = useState(null),
    dlg = useRef(null);
  useEffect(() => {
    if (active !== null && !dlg.current.open) dlg.current.showModal();
    else if (active === null && dlg.current.open) dlg.current.close();
  }, [active]);
  const picked = limit
    ? ["Brows", "Lashes", "Nails"]
        .map((category) => all.find((photo) => photo.category === category))
        .filter(Boolean)
    : all.filter((x) => filter === "All" || x.category === filter);
  const item = picked[active];
  return (
    <>
      {!limit && (
        <div className="filterbar">
          {filters.map((f) => (
            <button
              className={"pill " + (filter === f ? "selected" : "")}
              key={f}
              onClick={() => {
                select(null);
                setFilter(f);
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <div className={"gallerygrid " + (limit ? "short" : "")}>
        {picked.map((p, i) => (
          <button className="gallerytile" key={p.src} onClick={() => select(i)}>
            <span className="tilephoto">
              <Photo
                src={p.src}
                alt={p.caption}
                artwork={["Archive", "Aftercare", "Reviews", "Studio", "Gift vouchers"].includes(p.category)}
                sizes="(max-width: 640px) 46vw, 30vw"
              />
            </span>
            <span>{p.caption}</span>
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={dlg}
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === dlg.current) select(null);
        }}
      >
        <button
          className="round lightclose"
          onClick={() => select(null)}
          aria-label="Close photograph"
        >
          <Icon name="close" />
        </button>
        {item && (
          <>
            <img src={item.src} alt={item.caption} />
            <div className="lightnav">
              <button
                aria-label="Previous photograph"
                onClick={() =>
                  select((active + picked.length - 1) % picked.length)
                }
              >
                <Icon name="back" />
              </button>
              <p>
                {item.caption}
                <br />
                <a href={item.src} target="_blank" rel="noreferrer">
                  View full size
                </a>
                {item.source?.startsWith(instagram) && (
                  <SocialLink network="instagram" href={item.source} label="View the original Instagram post" />
                )}
              </p>
              <button
                aria-label="Next photograph"
                onClick={() => select((active + 1) % picked.length)}
              >
                <Icon name="next" />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
export function VoucherBlock() {
  return (
    <section className="voucherblock">
      <div>
        <span className="eyebrow">GIFT VOUCHERS</span>
        <h2>Let them choose.</h2>
        <p>
          A facial, a lash lift or a little time for themselves. Arrange a Lush
          Ladies Beauty voucher with Claire.
        </p>
        <Link className="btn light" href="/vouchers">
          Explore gift vouchers
        </Link>
      </div>
      <div className="giftcard">
        <img
          src={studioImages + "signed-wordmark.png"}
          alt="Lush Ladies Beauty by Claire Kelly"
        />
        <small>GIFT VOUCHER</small>
      </div>
    </section>
  );
}
function TreatmentIndex({ photos, services }) {
  const [selected, setSelected] = useState("skin");
  const category = categories.find((c) => c.slug === selected);
  const selectedIndex = categories.indexOf(category);
  const orderedCategories = categories
    .slice(selectedIndex)
    .concat(categories.slice(0, selectedIndex));
  return (
    <section className="treatment-index" aria-labelledby="menu-heading">
      <div className="wrap">
        <div className="index-heading">
          <div>
            <span className="eyebrow">The treatment menu</span>
            <h2 id="menu-heading">SERVICES</h2>
          </div>
          <Link href="/book" className="btn light">
            Book online <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="index-layout">
          <div className="index-list">
            {categories.map((c) => {
              const active = c.slug === selected;
              return (
                <div
                  className={active ? "index-item active" : "index-item"}
                  key={c.slug}
                >
                  <button
                    type="button"
                    aria-expanded={active}
                    aria-controls={"menu-" + c.slug}
                    onClick={() => setSelected(c.slug)}
                  >
                    <span>{c.name}</span>
                    <Icon name={active ? "arrow" : "plus"} />
                  </button>
                  <div id={"menu-" + c.slug} hidden={!active}>
                    <p>
                      {services
                        .filter(
                          (s) => s.category === c.slug && s.active !== false,
                        )
                        .map((s) => s.name)
                        .join(", ") || c.line}
                    </p>
                    <Link href={"/treatments/" + c.slug}>
                      Explore {c.name.toLowerCase()}{" "}
                      <Icon name="arrow" size={15} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <MotionStrip
            key={selected}
            variant="service-strip"
            label="service photographs"
            items={orderedCategories}
            renderLink={(c, duplicate) => (
              <Link
                key={c.slug}
                className="service-frame"
                href={"/treatments/" + c.slug}
                tabIndex={duplicate ? -1 : undefined}
                prefetch={false}
              >
                <Photo
                  src={imageFor(c.slug, photos) || studioImages + "studio-bed.webp"}
                  alt=""
                  sizes="(max-width: 760px) 76vw, 35vw"
                />
                <span>{c.heading}</span>
              </Link>
            )}
          />
        </div>
      </div>
    </section>
  );
}
export function Home({ photos }) {
  const { data } = useData();
  return (
    <>
      <Hero />
      {data?.banner && <p className="announce">{data.banner}</p>}
      <TreatmentRail moving />
      <section className="studio-edit wrap">
        <div className="edit-text">
          <span className="eyebrow">Skin at Lush Ladies</span>
          <h2>
            A facial with
            <br />
            Claire.
          </h2>
          <p>
            Some visits start with a peel, others with a conversation. Tell me
            how your skin has been feeling and we can work out where to start.
          </p>
          <div className="actions">
            <Link href="/treatments/skin" className="btn dark">
              Explore skin treatments <Icon name="arrow" size={17} />
            </Link>
            <a
              className="textlink"
              href={whatsapp("Hi Claire, could I ask about booking a facial?")}
            >
              Ask Claire
            </a>
          </div>
        </div>
        <figure className="edit-photo">
          <Photo
            src={studioImages + "studio-bed.webp"}
            alt="The treatment bed in Claire’s Hawkwood studio"
            position="50% 44%"
          />
        </figure>
      </section>
      <section className="discovery wrap">
        <header>
          <span className="eyebrow">At the studio</span>
          <h2>Find your treatment</h2>
        </header>
        <MotionStrip
          variant="photo-strip"
          label="featured treatments"
          items={workSamples}
          renderLink={(item, duplicate) => (
            <Link
              key={item.slug}
              className="discovery-card"
              href={"/treatments/" + item.slug}
              tabIndex={duplicate ? -1 : undefined}
              prefetch={false}
            >
              <span className="discovery-photo">
                <Photo
                  src={studioImages + item.src + ".webp"}
                  alt={item.caption}
                  sizes="(max-width: 640px) 70vw, 30vw"
                />
              </span>
              <span className="discovery-title">
                {item.title}
                <Icon name="arrow" />
              </span>
              <small>{item.caption}</small>
            </Link>
          )}
        />
      </section>
      <TreatmentIndex
        photos={photos}
        services={data?.services || initialServices}
      />
      <section className="work-edit wrap">
        <div className="sectionhead">
          <div>
            <span className="eyebrow">Photographed by Claire</span>
            <h2>Studio gallery</h2>
          </div>
          <Link className="textlink" href="/gallery">
            View gallery
          </Link>
        </div>
        <GalleryGrid photos={photos} limit={3} />
      </section>
      <section className="voucher-edit">
        <div className="wrap">
          <figure>
            <Photo
              src={studioImages + "voucher-campaign.webp"}
              position="50% 48%"
              alt="Claire’s Valentine’s voucher photograph, styled as a newspaper front page"
            />
          </figure>
          <div>
            <span className="eyebrow">Gift vouchers</span>
            <h2>
              Something
              <br />
              just for them.
            </h2>
            <p>
              Message me with the amount you’d like on your gift voucher and
              we’ll find a time for you to collect it from the studio.
            </p>
            <Link className="btn dark" href="/vouchers">
              Arrange a voucher <Icon name="arrow" size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap visit-edit">
        <div>
          <div className="claire-portrait">
            <img
              src={studioImages + "claire-portrait.webp"}
              width="642"
              height="644"
              alt="Claire Kelly"
              loading="lazy"
            />
          </div>
          <span className="eyebrow">Your therapist</span>
          <h2>Meet Claire</h2>
          <p>
            I qualified in 2004 and started out doing beauty treatments in
            clients’ homes. A hotel spa and a few salons across South
            Lanarkshire later, I opened my own treatment room in Hawkwood.
          </p>
          <Link href="/about" className="textlink">
            More about Claire
          </Link>
        </div>
        <div>
          <span className="eyebrow">From my clients</span>
          <h2>Kind words</h2>
          <blockquote>
            “Visited Claire for the first time tonight for henna brows &amp; I
            absolutely love them!!”
          </blockquote>
          {data?.reviews?.slice(-2).map((r) => (
            <blockquote key={r.id}>
              {r.text}
              <cite>{r.name}</cite>
            </blockquote>
          ))}
          <a
            className="textlink"
            href={
              instagram + "p/DUlAsfBjEJo/"
            }
          >
            Read the original review
          </a>
        </div>
      </section>
      <section className="faq-edit">
        <div className="wrap">
          <div>
            <span className="eyebrow">Before your visit</span>
            <h2>Common questions</h2>
            <Link className="textlink" href="/contact">
              Get in touch
            </Link>
          </div>
          <FAQ />
        </div>
      </section>
    </>
  );
}
export function Intro({ kicker, title, children }) {
  return (
    <div className="intro">
      {kicker && <span className="eyebrow">{kicker}</span>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Treatments({ slug, photos }) {
  const { data } = useData();
  const cat = categories.find((c) => c.slug === slug),
    sv = (data?.services || initialServices).filter(
      (s) => !cat || s.category === slug,
    );
  return (
    <>
      <div className="wrap treatment-lead">
        <Intro
          kicker="THE TREATMENT MENU"
          title={cat ? cat.heading : "Treatments"}
        >
          {cat
            ? cat.description
            : "Choose a treatment to see what Claire offers at her Hawkwood studio."}
        </Intro>
        <figure>
          <Photo
            src={
              cat
                ? imageFor(slug, photos) || studioImages + "studio-bed.webp"
                : studioImages + "studio-bed.webp"
            }
            alt={
              cat && imageFor(slug, photos)
                ? cat.heading + " at the studio"
                : "The treatment bed in Claire’s Hawkwood studio"
            }
          />
        </figure>
      </div>
      <TreatmentRail />
      <section className="wrap section">
        {!cat && (
          <div className="allcards">
            {categories.map((c) => (
              <Card c={c} photos={photos} key={c.slug} />
            ))}
          </div>
        )}
        <h2>{cat ? "Your appointment" : "The full menu"}</h2>
        <div className="servicelist">
          {sv.map((s) => (
            <div key={s.id}>
              <div>
                <span className="eyebrow">{s.category}</span>
                <h3>{s.name}</h3>
                <p>
                  {s.minutes ? s.minutes + " minutes. " : ""}
                  {money(s.price)}
                </p>
              </div>
              <Link className="btn outline" href={"/book?service=" + s.id}>
                Choose treatment
              </Link>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
function Film() {
  return (
    <section className="film">
      <div>
        <span className="eyebrow">From Claire’s Instagram</span>
        <h2>A BioRePeel with Claire</h2>
        <p>Watch Claire at work in her Hawkwood studio.</p>
        <SocialLink network="instagram" href={instagramReel} label="Watch Claire’s BioRePeel reel on Instagram" />
      </div>
      <a className="filmposter" href={instagramReel} target="_blank" rel="noreferrer" aria-label="Watch Claire’s BioRePeel treatment on Instagram">
        <img src={studioImages + "biorepeel-film.webp"} alt="Claire applying a BioRePeel facial" />
        <span><Icon name="play" size={18} /> Watch the reel</span>
      </a>
    </section>
  );
}
export function Gallery({ photos }) {
  return (
    <div className="wrap section">
      <Intro kicker="THE STUDIO GALLERY" title="The studio photo album">
        Lash lifts, brow appointments and afternoons in the treatment room. Pick
        a treatment to see the photos, or open one for a closer look.
      </Intro>
      <GalleryGrid photos={photos} />
      <div className="gallery-social"><SocialLinks /></div>
      <Film />
    </div>
  );
}
export function About() {
  return (
    <div className="wrap section">
      <div className="split story">
        <div>
          <Intro kicker="MEET YOUR THERAPIST" title="I’m Claire Kelly.">
            I trained at college and qualified as a beauty therapist in 2004.
            Lush Ladies began as a mobile salon, so my first treatment rooms
            were my clients’ own homes.
          </Intro>
          <p>
            I went on to work in a hotel spa and in salons across South
            Lanarkshire. These days you’ll find me in Hawkwood. I do brows,
            lashes, nails, waxing and facials here.
          </p>
          <a className="btn dark" href={whatsapp()}>
            Ask Claire
          </a>
        </div>
        <a
          className="storyphoto"
          href={instagram + "p/DUabB-vDCDv/"}
          target="_blank"
          rel="noreferrer"
          aria-label="Open Claire’s original introduction"
        >
          <Photo
            src={studioImages + "about-claire.webp"}
            alt="Claire’s Instagram introduction, with her portrait and the story of Lush Ladies Beauty"
            position="center"
          />
        </a>
      </div>
    </div>
  );
}
export function Contact() {
  return (
    <div className="wrap section contact-page studio-guide">
      <div className="visit-intro">
        <Intro kicker="Find the studio" title="Visit Claire in Hawkwood">
          My treatment room is in Hawkwood, East Kilbride, G75 0DU. Visits are by appointment.
        </Intro>
        <figure className="visit-room">
          <Photo src={studioImages + "studio-bed.webp"} alt="The treatment bed at Claire’s Hawkwood studio" sizes="(max-width: 760px) 100vw, 44vw" />
        </figure>
      </div>
      <div className="visit-practical">
        <section aria-labelledby="get-in-touch">
          <h2 id="get-in-touch">Get in touch</h2>
          <a className="visit-phone" href="tel:+447738954200">{phone}</a>
          <a className="visit-email" href="mailto:lushladiesbeauty@hotmail.co.uk">lushladiesbeauty@hotmail.co.uk</a>
          <div className="visit-channels">
            <a className="btn dark" href={whatsapp()}>Message Claire</a>
            <SocialLinks />
          </div>
        </section>
        <section aria-labelledby="opening-hours">
          <h2 id="opening-hours">Opening hours</h2>
          <dl className="studio-hours">
            {days.map(([day, hours]) => (
              <div key={day}><dt>{day}</dt><dd>{hours}</dd></div>
            ))}
          </dl>
        </section>
      </div>
      <section className="guide-line directions" aria-labelledby="directions">
        <div>
          <h2 id="directions">Getting here</h2>
          <p>The map shows the Hawkwood area. Message me for directions to the treatment room before your appointment.</p>
        </div>
        <div className="guide-actions">
          <a className="textlink" href="https://www.google.com/maps/search/?api=1&query=Hawkwood+East+Kilbride" target="_blank" rel="noreferrer">Open area map <Icon name="pin" size={17} /></a>
          <a className="textlink" href={whatsapp("Hi Claire, could you send me directions to the studio for my appointment?")}>Ask for directions <Icon name="arrow" size={15} /></a>
        </div>
      </section>
      <section className="first-visit" aria-labelledby="first-visit-heading">
        <figure><Photo src={studioImages + "claire-portrait.webp"} alt="Claire Kelly, your beauty therapist" sizes="(max-width: 760px) 36vw, 220px" /></figure>
        <div>
          <h2 id="first-visit-heading">Your first visit</h2>
          <p>Tell me which treatment you have in mind. If it’s your first brow or lash tint with me, get in touch before booking so we can talk about a patch test.</p>
          <Link href="/about" className="textlink">Meet Claire <Icon name="arrow" size={15} /></Link>
        </div>
      </section>
      <section className="guide-line" aria-labelledby="manage-visit">
        <div>
          <h2 id="manage-visit">Already booked?</h2>
          <p>You can change an online booking in your account. If your visit is less than 24 hours away, message me directly.</p>
        </div>
        <div className="guide-actions"><Link href="/account" className="btn dark">Your appointments</Link></div>
      </section>
    </div>
  );
}

export function Vouchers() {
  const [to, setTo] = useState(""),
    [from, setFrom] = useState(""),
    [amount, setAmount] = useState("");
  return (
    <div className="wrap section vouchers-page studio-guide">
      <Intro kicker="GIFT VOUCHERS" title="A treat of their choice">
        Put their name on a Lush Ladies gift voucher and choose how much you’d like to give.
      </Intro>
      <div className="split top voucher-builder">
        <div className="voucherpreview">
          <Photo src={studioImages + "studio-bed.webp"} alt="" sizes="(max-width: 760px) 94vw, 45vw" />
          <div className="giftcard">
            <img src={studioImages + "signed-wordmark.png"} alt="Lush Ladies Beauty" />
            <small>GIFT VOUCHER</small>
            {to && <strong>For {to}</strong>}
            {amount && <span>£{amount}</span>}
            {from && <span>From {from}</span>}
          </div>
        </div>
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            location.href = whatsapp(
              "Hi Claire, I'd like to arrange a gift voucher" +
                (amount ? " for £" + amount : "") +
                (to ? " for " + to : "") +
                (from ? " from " + from : "") +
                ". Could you let me know how to pay and collect it?",
            );
          }}
        >
          <h2>Personalise your voucher</h2>
          <label>
            Recipient’s name
            <input
              maxLength="70"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              autoComplete="off"
            />
          </label>
          <label>
            Your name
            <input
              maxLength="70"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              autoComplete="given-name"
            />
          </label>
          <label>
            Amount in pounds <small>Optional</small>
            <input
              type="number"
              min="1"
              max="1000"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <button className="btn dark">Enquire on WhatsApp</button>
          <small>Claire will confirm payment and collection with you.</small>
        </form>
      </div>
      <section className="gift-treatment-ideas" aria-labelledby="gift-ideas">
        <h2 id="gift-ideas">What could they choose?</h2>
        <div className="gift-ideas-grid">
          {[
            ["lashes", "An LVL lash lift", "lash-lift-profile"],
            ["nails", "A nail appointment", "pink-biab"],
            ["skin", "A facial with Claire", "biorepeel-film"],
          ].map(([slug, name, image]) => (
            <Link key={slug} href={"/treatments/" + slug}>
              <span className="gift-treatment-photo"><Photo src={studioImages + image + ".webp"} alt="" sizes="(max-width: 540px) 94vw, 30vw" /></span>
              <span className="gift-treatment-label">{name}<Icon name="arrow" size={17} /></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="guide-line" aria-labelledby="voucher-collection">
        <div>
          <h2 id="voucher-collection">Collect in Hawkwood</h2>
          <p>Once you’ve sent your voucher details, I’ll confirm payment and arrange a time for you to collect it from the studio.</p>
        </div>
        <div className="guide-actions"><Link className="textlink" href="/contact">Find the studio <Icon name="pin" size={17} /></Link></div>
      </section>
      <section className="guide-line voucher-redeem" aria-labelledby="voucher-use">
        <div>
          <h2 id="voucher-use">Have a gift voucher?</h2>
          <p>Send me the details on your voucher and the treatment you’d like. We can find a time for your visit.</p>
        </div>
        <div className="guide-actions"><a className="btn dark" href={whatsapp("Hi Claire, I have a Lush Ladies gift voucher and would like to arrange a visit.")}>Arrange a visit</a></div>
      </section>
    </div>
  );
}
