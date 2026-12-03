import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import { whatsapp } from "../lib/salon";

export function StudioLead({
  title,
  children,
  photo,
  position = "50% 45%",
  action,
  section,
  compact = false,
}) {
  return (
    <header
      className={
        "studio-lead" +
        (compact ? " compact" : "") +
        (photo ? " photographic" : " paper")
      }
    >
      {photo && (
        <Image
          fill
          preload
          sizes="100vw"
          src={"/media/instagram/" + photo + ".webp"}
          alt=""
          style={{ objectPosition: position }}
        />
      )}
      <div className="wrap lead-content">
        <nav aria-label="Breadcrumb" className="lead-path">
          <Link href="/">Lush Ladies Beauty</Link>
          <span aria-hidden="true">/</span>
          {section ? (
            <Link href="/treatments">Treatments</Link>
          ) : (
            <span>Hawkwood studio</span>
          )}
        </nav>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
        {action && (
          <a className={"btn " + (photo ? "light" : "dark")} href={action.href}>
            {action.label}
            <Icon name="next" size={15} />
          </a>
        )}
      </div>
    </header>
  );
}

export function VisitBand({
  title = "Arrange your visit",
  children,
  href = "/book",
  label = "Choose a treatment",
}) {
  return (
    <section className="visit-band">
      <div className="wrap">
        <div>
          <h2>{title}</h2>
          <p>{children}</p>
        </div>
        <Link href={href} className="btn light">
          {label}
          <Icon name="arrow" size={15} />
        </Link>
      </div>
    </section>
  );
}

export function AccountUpdate() {
  return (
    <>
      <StudioLead compact title="Your account">
        Customer sign-in, appointment history and online appointment management
        are planned for our second website update.
      </StudioLead>
      <section className="wrap release-options">
        <article>
          <Icon name="calendar" />
          <h2>Book a treatment</h2>
          <p>
            Choose your treatment and send Claire your preferred days on
            WhatsApp. She’ll confirm a time with you.
          </p>
          <Link className="btn dark" href="/book">
            Choose a treatment
          </Link>
        </article>
        <article>
          <Icon name="clock" />
          <h2>Change a visit</h2>
          <p>
            Send your name and the date of your appointment so Claire can find
            it in her diary.
          </p>
          <a
            className="textlink"
            href={whatsapp(
              "Hi Claire, I’d like to change an existing appointment.",
            )}
          >
            Message Claire <Icon name="arrow" size={15} />
          </a>
        </article>
      </section>
    </>
  );
}
