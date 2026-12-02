"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import albumLinks from "../lib/album-links.json";
import Icon from "./Icon";
import {
  categories,
  initialServices,
  whatsapp,
  phone,
  days,
  facebook,
  questions,
  money,
} from "../lib/salon";
import { useData } from "./useStudio";
const slides = [
  {
    label: "LVL lashes",
    photo: "/media/lash-lift-01.jpg",
    alt: "An LVL lash lift photographed by Claire",
    position: "50% 45%",
  },
  {
    label: "Skin treatments",
    photo: "/media/dermaplaning.jpg",
    alt: "A dermaplaning treatment from Claire’s studio album",
    position: "50% 48%",
  },
  {
    label: "French nails",
    photo: "/media/nails-01.jpg",
    alt: "A French manicure with a silver glitter accent by Claire",
    position: "50% 54%",
  },
];
const workSamples = [
  {
    slug: "brows",
    title: "A brow appointment",
    caption: "Before and after",
    src: "/media/brows-arch.jpg",
  },
  {
    slug: "lashes",
    title: "An LVL lash lift",
    caption: "The finished lashes",
    src: "/media/lash-lift-02.jpg",
  },
  {
    slug: "skin",
    title: "LED light therapy",
    caption: "In the treatment room",
    src: "/media/led-light.jpg",
  },
  {
    slug: "nails",
    title: "French tips",
    caption: "With a silver glitter edge",
    src: "/media/nails-01.jpg",
  },
];
function Photo({
  src,
  alt = "",
  sizes = "(max-width: 700px) 95vw, 45vw",
  position,
  priority = false,
}) {
  return src?.startsWith("/media/") ? (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      style={{ objectFit: "cover", objectPosition: position || "center" }}
      quality={85}
    />
  ) : (
    <img src={src} alt={alt} loading="lazy" />
  );
}
export function Hero() {
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(true),
    [motion, setMotion] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMotion(!m.matches);
      setPaused(m.matches);
    };
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (paused || !motion) return;
    const id = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, 8000);
    return () => clearInterval(id);
  }, [paused, motion]);
  const s = slides[index];
  return (
    <section
      className={"hero " + (paused ? "still" : "moving")}
      aria-label="Lush Ladies Beauty"
    >
      <div className="hero-photo" key={s.photo}>
        <Photo
          src={s.photo}
          alt={s.alt}
          sizes="100vw"
          priority={index === 0}
          position={s.position}
        />
      </div>
      <div className="scrim" />
      <div className="glow glowone" />
      <div className="glow glowtwo" />
      <div className="hero-inner">
        <div className="place">
          <span>Hawkwood</span>
          <span>East Kilbride</span>
        </div>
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
      <div className="slide-controls">
        <span className="frame-caption">{s.label}</span>
        <div className="dots">
          {slides.map((v, i) => (
            <button
              key={v.label}
              className={i === index ? "on" : ""}
              aria-label={"Show " + v.label}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          className="round"
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => {
            if (paused) setMotion(true);
            setPaused(!paused);
          }}
        >
          <Icon name={paused ? "play" : "pause"} size={16} />
        </button>
      </div>
    </section>
  );
}
function Matches({ photos, group }) {
  return photos.find((x) => x.category?.toLowerCase() === group)?.src;
}
function imageFor(slug, photos) {
  const known = {
    skin: "/media/skin-01.jpg",
    brows: "/media/brows-01.jpg",
    lashes: "/media/lash-lift-02.jpg",
    nails: "/media/nails-01.jpg",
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
  const [paused, setPaused] = useState(false);
  return (
    <div className={"motion-strip " + variant} data-paused={paused}>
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
      <button
        type="button"
        className="motion-control"
        aria-label={(paused ? "Play " : "Pause ") + label}
        onClick={() => setPaused((value) => !value)}
      >
        <Icon name={paused ? "play" : "pause"} size={15} />
      </button>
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
          src="/media/wordmark.jpg"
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
                  src={imageFor(c.slug, photos) || "/media/studio.jpg"}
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
            src="/media/skin-treatment.jpg"
            alt="A facial in progress in Claire’s treatment room"
            position="50% 42%"
          />
          <figcaption>Inside the treatment room</figcaption>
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
                  src={item.src}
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
              src="/media/voucher-display.jpg"
              alt="Claire’s printed Lush Ladies Beauty gift vouchers"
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
              src="/media/about-claire.jpg"
              width="1170"
              height="1462"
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
              photos.find((p) => p.src === "/media/kind-words-01.jpg")
                ?.source || facebook + "reviews/"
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
                ? imageFor(slug, photos) || "/media/studio.jpg"
                : "/media/dermaplaning.jpg"
            }
            alt={
              cat
                ? cat.heading + " at the studio"
                : "Dermaplaning from the studio album"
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
  const [watch, setWatch] = useState(false);
  return (
    <section className="film">
      <div>
        <span className="eyebrow">IN THE TREATMENT ROOM</span>
        <h2>A BioRePeel with Claire</h2>
        <p>Watch Claire at work in her Hawkwood studio.</p>
        <a
          className="textlink"
          href="https://www.facebook.com/reel/1239763514185279/"
          target="_blank"
          rel="noreferrer"
        >
          Open the film on Facebook
        </a>
      </div>
      {watch ? (
        <iframe
          title="Claire’s BioRePeel treatment film"
          src="https://www.facebook.com/plugins/video.php?height=476&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1239763514185279%2F&show_text=false&width=267&t=0"
          allow="encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button className="filmposter" onClick={() => setWatch(true)}>
          <img src="/media/skin-treatment.jpg" alt="" />
          <span>
            <Icon name="play" size={18} /> Play the film
          </span>
        </button>
      )}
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
      <p>
        <a className="textlink" href={facebook + "photos/"}>
          See Claire’s full Facebook album
        </a>
      </p>
      <details className="archive-links">
        <summary>More photographs from the Facebook album</summary>
        <div>
          {Object.entries(albumLinks).map(([category, items]) => (
            <section key={category}>
              <h3>{category}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item.source}>
                    <a href={item.source} target="_blank" rel="noreferrer">
                      {item.caption}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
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
          href="/media/about-claire.jpg"
          target="_blank"
          rel="noreferrer"
          aria-label="Open Claire’s original introduction"
        >
          <Photo
            src="/media/about-claire.jpg"
            alt="Claire’s original introduction, with her portrait and the story of Lush Ladies Beauty"
            position="center"
          />
        </a>
      </div>
    </div>
  );
}
export function Contact() {
  return (
    <div className="wrap section contact-page">
      <Intro kicker="VISIT THE STUDIO" title="Find Claire in Hawkwood">
        Lush Ladies Beauty is in Hawkwood, East Kilbride, G75 0DU. For
        directions to your appointment, get in touch with Claire.
      </Intro>
      <div className="split top">
        <div className="panel">
          <h2>Get in touch</h2>
          <p>
            <a href="tel:+447738954200">{phone}</a>
            <br />
            <a href="mailto:lushladiesbeauty@hotmail.co.uk">
              lushladiesbeauty@hotmail.co.uk
            </a>
            <br />
            <a href="https://www.instagram.com/lushladiesbeauty/">
              Instagram @lushladiesbeauty
            </a>
          </p>
          <div className="actions">
            <a className="btn dark" href={whatsapp()}>
              WhatsApp Claire
            </a>
            <a className="btn outline" href={facebook}>
              Facebook
            </a>
          </div>
          <p>
            <a
              className="textlink"
              href="https://www.google.com/maps/search/?api=1&query=Hawkwood+East+Kilbride"
              target="_blank"
              rel="noreferrer"
            >
              View the Hawkwood area on a map
            </a>
          </p>
        </div>
        <div className="panel">
          <h2>Opening hours</h2>
          {days.map(([d, h]) => (
            <div className="line" key={d}>
              <span>{d}</span>
              <span>{h}</span>
            </div>
          ))}
          <p>Please arrange your time before visiting.</p>
        </div>
      </div>
    </div>
  );
}
export function Vouchers() {
  const [to, setTo] = useState(""),
    [from, setFrom] = useState(""),
    [amount, setAmount] = useState("");
  return (
    <div className="wrap section vouchers-page">
      <Intro kicker="GIFT VOUCHERS" title="A treat of their choice">
        Choose an amount and send me the name you’d like on the voucher. We can
        arrange payment and collection by message.
      </Intro>
      <div className="split top">
        <div className="voucherpreview">
          <div className="giftcard">
            <img src="/media/wordmark.jpg" alt="Lush Ladies Beauty" />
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
          <h2>Arrange your voucher</h2>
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
    </div>
  );
}
