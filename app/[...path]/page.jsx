import { notFound } from "next/navigation";
import {
  Gallery,
  About,
  Contact,
  Treatments,
  Vouchers,
  FAQ,
} from "../../components/Public";
import VisitRequest from "../../components/VisitRequest";
import { AccountUpdate, StudioLead } from "../../components/StudioPages";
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
  const category = path[0] === "treatments" && categories.find(c => c.slug === path[1]);
  return {
    ...(category ? { description: category.description + " Book with Claire Kelly in East Kilbride on WhatsApp." } : {}),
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
        <VisitRequest
          initialOffer={typeof q.offer === "string" ? q.offer : ""}
          initial={typeof q.service === "string" ? q.service : ""}
          moving={typeof q.move === "string" && !!q.move}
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
      return <AccountUpdate />;
    case "dashboard":
    case "dashboard/preview":
      return <Dashboard preview={k.endsWith("preview")} />;
    case "faqs":
      return (
        <><StudioLead compact title="Questions & policies">A few things to know before booking your visit to Lush Ladies Beauty.</StudioLead><div className="wrap narrow section"><FAQ full /></div></>
      );
    case "privacy":
      return (
        <>
        <StudioLead compact title="Privacy">How Claire handles appointment enquiries, vouchers and studio records.</StudioLead>
        <div className="wrap narrow section prose">
          <h2>Appointment enquiries</h2>
          <p>
            When you send an appointment request, WhatsApp opens with your treatment details. Claire uses the information you send to arrange your visit. For email vouchers, the studio uses the names and email address you provide to issue and deliver your gift. Where online card checkout is available, Stripe handles payment and an email service delivers the voucher.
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
            contact details or request removal of your information.
          </p>
          <a
            className="btn dark"
            href={whatsapp(
              "Hi Claire, I have a question about my information on the studio website",
            )}
          >
            Contact Claire
          </a>
        </div></>
      );
    default:
      notFound();
  }
}
