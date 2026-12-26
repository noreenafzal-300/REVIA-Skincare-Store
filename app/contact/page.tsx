import type { Metadata } from "next";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site-info";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact REVIA about a product or an order.",
};

export default function Page() {
  return (
    <InfoPage
      title="Contact Us"
      lead="Do you have a question about a product or your order?"
    >
      <h2>Write to us</h2>
      <p>Please include your order number if you have one.</p>

      {CONTACT_EMAIL && (
        <p>
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      )}

      {CONTACT_PHONE && (
        <p>
          Phone: <a href={`tel:${CONTACT_PHONE}`}>{CONTACT_PHONE}</a>
        </p>
      )}

      {!CONTACT_EMAIL && !CONTACT_PHONE && (
        <p>Our contact details will be published here soon.</p>
      )}
    </InfoPage>
  );
}
