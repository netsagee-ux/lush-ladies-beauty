export const instagram = "https://www.instagram.com/lushladiesbeauty/";
export const phone = "07738 954200";
export const facebook = "https://www.facebook.com/clairebeauty.lushladies/";
export const whatsapp = (text) =>
  "https://wa.me/447738954200?text=" +
  encodeURIComponent(text || "Hi Claire, I'd like to ask about a treatment");
export const days = [
  ["Monday", "9.30 am to 2.30 pm"],
  ["Tuesday", "5 pm to 10 pm"],
  ["Wednesday", "9.30 am to 10 pm"],
  ["Thursday", "9.30 am to 10 pm"],
  ["Friday", "9.30 am to 7 pm"],
  ["Saturday", "9 am to 5 pm"],
];
export const categories = [
  {
    slug: "skin",
    name: "Skin",
    heading: "Skin treatments",
    line: "If you're thinking about a peel or microneedling, start with a chat about your skin.",
    description:
      "I offer BioRePeel, microneedling, dermaplaning and LED at the studio. If you’re unsure which facial to book, message me and we’ll talk it through.",
  },
  {
    slug: "brows",
    name: "Brows",
    heading: "Brow treatments",
    line: "A brow dye appointment with Claire in Hawkwood.",
    description:
      "For a brow dye, we’ll talk through the colour first. If this is your first tint with me, message before booking so I can advise on a patch test.",
  },
  {
    slug: "lashes",
    name: "Lashes",
    heading: "Lash treatments",
    line: "A little lift for your own lashes.",
    description:
      "An LVL lift works with your own lashes. There are photos of finished lifts in my album. If you’re new to tinting, get in touch before choosing a time.",
  },
  {
    slug: "nails",
    name: "Nails",
    heading: "Nail appointments",
    line: "Book a little time for your nails.",
    description:
      "You can see a soft pink BIAB manicure in my photo album. If you have a finish in mind, send me a picture when you book.",
  },
  {
    slug: "waxing",
    name: "Waxing",
    heading: "Waxing appointments",
    line: "Choose the right appointment for the area you have in mind.",
    description:
      "Let me know which area you’d like waxed when you book. I can then confirm the price and how long to allow.",
  },
];
export const initialServices = [
  ["lash-lift", "LVL lash lift", "lashes"],
  ["lash-dye", "Lash dye", "lashes"],
  ["brow-dye", "Brow dye", "brows"],
  ["biorepeel", "BioRePeel", "skin"],
  ["microneedling", "Microneedling", "skin"],
  ["dermaplaning", "Dermaplaning facial", "skin"],
  ["enzyme-peel", "Enzyme peel", "skin"],
  ["led", "LED light therapy", "skin"],
  ["skin-duo", "Microneedling with BioRePeel", "skin"],
  ["nails", "Nail appointment", "nails"],
  ["waxing", "Waxing appointment", "waxing"],
].map(([id, name, category]) => ({
  id,
  name,
  category,
  price: null,
  minutes: null,
  active: true,
}));
export const questions = [
  [
    "How do I book?",
    "Choose your treatment, then message me on WhatsApp with a couple of days that suit you. I’ll reply with the price and confirm a time.",
  ],
  [
    "How much is my treatment?",
    "You’ll find confirmed prices on the treatment menu. If a price isn’t listed, ask me on WhatsApp before booking.",
  ],
  [
    "Will I need a patch test?",
    "Booking your first brow or lash treatment with me? Get in touch beforehand and I’ll let you know whether to come in for a patch test.",
  ],
  [
    "Can I change my appointment?",
    "Please give me at least 24 hours’ notice. Message me on WhatsApp with your appointment date so I can find it in my diary.",
  ],
  [
    "Can I buy a gift voucher?",
    "Yes. Choose an LVL lash lift voucher or a gift amount on the vouchers page. You can arrange email delivery or studio collection.",
  ],
];
export const money = (p) =>
  p == null
    ? "Ask Claire for the price"
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP",
        maximumFractionDigits: p % 100 === 0 ? 0 : 2,
        minimumFractionDigits: p % 100 === 0 ? 0 : 2,
      }).format(p / 100);
export const formatTime = (iso) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
