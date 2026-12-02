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
      "Claire offers BioRePeel and microneedling at the studio. Tell her what you would like to work on and she can talk you through the options, preparation and aftercare.",
  },
  {
    slug: "brows",
    name: "Brows",
    heading: "Brow treatments",
    line: "A brow dye appointment with Claire in Hawkwood.",
    description:
      "If you usually pencil in your brows, ask Claire about brow dye. You can discuss the colour and any patch test needed before booking.",
  },
  {
    slug: "lashes",
    name: "Lashes",
    heading: "Lash treatments",
    line: "A little lift for your own lashes.",
    description:
      "A lash lift works with the lashes you already have. Ask Claire about a lift or dye, whether you need a patch test and how to look after your lashes afterwards.",
  },
  {
    slug: "nails",
    name: "Nails",
    heading: "Nail appointments",
    line: "Book a little time for your nails.",
    description:
      "Have a colour or a finish in mind? Send Claire a photo of what you like and ask which nail appointment to choose.",
  },
  {
    slug: "waxing",
    name: "Waxing",
    heading: "Waxing appointments",
    line: "Choose the right appointment for the area you have in mind.",
    description:
      "Tell Claire which area you would like waxed. She can confirm the price, appointment length and anything you need to do before your visit.",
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
    "Choose a treatment in the booking diary. If there are no times listed, message Claire with the days that suit you.",
  ],
  [
    "How much is my treatment?",
    "The diary shows the price when Claire has added it. For a tailored treatment or a price you cannot see, ask Claire before booking.",
  ],
  [
    "Will I need a patch test?",
    "Please ask Claire before a lash or brow treatment, especially if it is your first visit or something has changed since your last appointment.",
  ],
  [
    "Can I change my appointment?",
    "Please give Claire at least 24 hours’ notice. Use your account to move or cancel an online booking, or contact Claire if your appointment is sooner.",
  ],
  [
    "Can I buy a gift voucher?",
    "Yes. Message Claire to arrange a voucher and she will help with the amount and collection details.",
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
