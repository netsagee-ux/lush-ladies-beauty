import { editDiary, requireThat } from "./store";
import { note } from "./appointments";
export async function settlePayment(provider, reference, id, amount, currency) {
  await editDiary((d) => {
    const b = d.bookings.find((x) => x.id === reference);
    requireThat(
      b &&
        b.paymentProvider === provider &&
        b.price === amount &&
        currency.toLowerCase() === "gbp" &&
        (!b.paymentIntent || b.paymentIntent === id),
      "Payment details do not match.",
      409,
    );
    if (b.paidOnline) return;
    b.paymentIntent = id;
    b.payment = "Paid online";
    b.paidOnline = true;
    b.paidAt = new Date().toISOString();
    if (b.status === "cancelled") b.refundReview = true;
    note(
      d,
      b.userId,
      "Payment received",
      "Your online payment for " + b.service + " has been received.",
      "paid-" + b.id,
    );
  });
}
