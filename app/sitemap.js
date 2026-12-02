import { categories } from "../lib/salon";
export default function sitemap() {
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    "lush-ladies-beauty.vercel.app";
  return [
    "",
    "/treatments",
    "/gallery",
    "/about",
    "/contact",
    "/vouchers",
    "/faqs",
    "/privacy",
    ...categories.map((c) => "/treatments/" + c.slug),
  ].map((path) => ({ url: "https://" + host + path }));
}
