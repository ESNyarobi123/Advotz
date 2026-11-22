/**
 * Advo TZ's own contact details, in one place.
 *
 * These numbers appear in the footer, on the contact page and wherever a visitor
 * is told to call or message us. Spreading the literals across components is how
 * the site ended up publishing a placeholder line that nobody answers, so every
 * public surface reads from here instead.
 *
 * `phone` is the display form. `tel` and `whatsapp` are the same line expressed
 * the two ways a phone can act on it, derived from the digits so the three can
 * never disagree about which number is ours.
 */
const PHONE_DIGITS = "255771887676";

export const CONTACT = {
  phone: "+255 771 887 676",
  tel: `tel:+${PHONE_DIGITS}`,
  whatsapp: `https://wa.me/${PHONE_DIGITS}`,
  email: "info@advowifi.com",
  securityEmail: "security@advowifi.com",
  location: "Dar es Salaam, Tanzania",
} as const;

/** WhatsApp click-to-chat with a greeting already filled in. */
export function whatsappHref(message: string): string {
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}
