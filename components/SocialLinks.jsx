import Icon from "./Icon";
import { facebook, instagram } from "../lib/salon";

export function SocialLink({ network, href, label }) {
  return (
    <a className="social-icon" href={href} aria-label={label} title={label} target="_blank" rel="noreferrer">
      <Icon name={network} size={22} />
    </a>
  );
}

export default function SocialLinks() {
  return (
    <div className="social-links" role="group" aria-label="Lush Ladies Beauty on social media">
      <SocialLink network="instagram" href={instagram} label="Lush Ladies Beauty on Instagram" />
      <SocialLink network="facebook" href={facebook} label="Lush Ladies Beauty on Facebook" />
    </div>
  );
}
