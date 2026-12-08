// Liens d'action des fiches d'assemblées.

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** WhatsApp attend le numéro international sans « + » ni espaces. */
export const whatsappLink = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`;

export const mailLink = (email: string) => `mailto:${email}`;

export const directionsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function formatAddress(parts: { address: string | null; postalCode: string | null; city: string }) {
  return [parts.address, [parts.postalCode, parts.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}
