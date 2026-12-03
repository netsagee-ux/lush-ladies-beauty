import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./style.css";
import "./studio-pages.css";
import { Header, Footer } from "../components/Frame";
export const metadata = {
  title: {
    default: "Lush Ladies Beauty | Claire Kelly in East Kilbride",
    template: "%s | Lush Ladies Beauty",
  },
  description:
    "Skin, brows, lashes, nails and waxing with Claire Kelly in Hawkwood, East Kilbride. Browse treatments, book on WhatsApp or arrange a lash lift gift voucher by email.",
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f1e8",
};
export default function Layout({ children }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
