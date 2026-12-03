import { money, phone } from "./salon";

export function voucherMessage(v) {
  const gift =
    v.kind === "lash"
      ? "an LVL lash lift"
      : money(v.amount) + " towards a studio treatment";
  return (
    "Hello " +
    v.recipient +
    ",\n\n" +
    (v.sender || "Someone special") +
    " has given you " +
    gift +
    " at Lush Ladies Beauty.\n\nYour voucher code is " +
    v.code +
    ".\n\nTo arrange your visit, message Claire on WhatsApp at " +
    phone +
    " and quote your voucher code.\n\nClaire Kelly\nLush Ladies Beauty, Hawkwood, East Kilbride"
  );
}
