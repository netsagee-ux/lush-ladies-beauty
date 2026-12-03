import { notFound } from "next/navigation";
import {
  Gallery,
  About,
  Contact,
  Treatments,
  Vouchers,
  Intro,
  FAQ,
} from "../../components/Public";
import { Booking, Account } from "../../components/Clients";
import { OfferPage } from "../../components/Member";
import Dashboard from "../../components/Dashboard";
import { categories, whatsapp } from "../../lib/salon";
import { photographs } from "../../lib/photos";
const pages = {
  offers: "Studio offers",
  treatments: "Treatments",
  gallery: "Studio gallery",
  about: "Meet Claire",
  contact: "Visit the studio",
  vouchers: "Gift vouchers",
  faqs: "Questions and policies",
  privacy: "Privacy",
  book: "Book an appointment",
  account: "Your account",
  login: "Sign in",
  signup: "Sign up",
  dashboard: "Studio diary",
  "dashboard/preview": "Sample studio diary",
};
export async function generateMetadata({ params }) {
  const { path } = await params,
    k = path.join("/");
  return {
    title:
      pages[k] ||
      categories.find((c) => c.slug === path[1])?.heading ||
      "Page not found",
    ...(["book", "account", "login", "signup", "dashboard"].includes(path[0])
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}
export default async function Page({ params, searchParams }) {
  const { path } = await params,
    q = await searchParams,
    k = path.join("/");
  if (
    k === "treatments" ||
    (path.length === 2 &&
      path[0] === "treatments" &&
      categories.some((c) => c.slug === path[1]))
  )
    return <Treatments slug={path[1]} photos={photographs()} />;
  switch (k) {
    case "offers":
      return <OfferPage />;
    case "book":
      return (
        <Booking
          initialOffer={typeof q.offer === "string" ? q.offer : ""}
          initial={typeof q.service === "string" ? q.service : ""}
          repeatId={typeof q.move === "string" ? q.move : ""}
        />
      );
    case "gallery":
      return <Gallery photos={photographs()} />;
    case "about":
      return <About />;
    case "contact":
      return <Contact />;
    case "vouchers":
      return <Vouchers />;
    case "login":
    case "account":
    case "signup":
      return <Account mode={k === "signup" ? "signup" : "login"} />;
    case "dashboard":
    case "dashboard/preview":
      return <Dashboard preview={k.endsWith("preview")} />;
    case "faqs":
      return (
        <div className="wrap narrow section">
          <Intro kicker="YOUR VISIT" title="Questions and policies" />
          <FAQ full />
        </div>
      );
    case "privacy":
      return (
        <div className="wrap narrow section prose">
          <Intro kicker="YOUR INFORMATION" title="Privacy" />
          <h2>Bookings and accounts</h2>
          <p>
            The studio uses your name, email address and contact number to
            manage appointments. An essential session cookie keeps you signed
            in. Passwords are stored as salted hashes.
          </p>
          <h2>Studio records</h2>
          <p>
            Claire can record information about a visit, its payment status and
            any patch test you have discussed with her. Only the studio account
            can see private notes. Please discuss any detailed health
            information with Claire directly.
          </p>
          <h2>Photos and reviews</h2>
          <p>
            The gallery includes images Claire has shared on the salon’s
            Instagram profile. Get in touch to ask about an image, change your
            account details or request removal of your information.
          </p>
          <a
            className="btn dark"
            href={whatsapp(
              "Hi Claire, I have a question about my information on the studio website",
            )}
          >
            Contact Claire
          </a>
        </div>
      );
    default:
      notFound();
  }
}
