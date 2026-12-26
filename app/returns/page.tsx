import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Returns",
  description: "How to report a problem with a REVIA order.",
};

export default function Page() {
  return (
    <InfoPage title="Returns" lead="What to do if something is not right.">
      <h2>Damaged or wrong products</h2>
      <p>
        If a product arrives damaged, or is not what you ordered, please{" "}
        <Link href="/contact">contact us</Link> within 7 days of delivery.
        Include your order number and a photo.
      </p>

      <h2>Opened products</h2>
      <p>
        For hygiene reasons, we cannot take back opened skincare products
        unless they arrived damaged or were sent by mistake.
      </p>
    </InfoPage>
  );
}
