import type { Metadata } from "next";
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "@/lib/delivery";
import { TAX_RATE } from "@/lib/tax";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Delivery",
  description: "REVIA delivery cost and payment information.",
};

export default function Page() {
  return (
    <InfoPage
      title="Delivery"
      lead="What delivery costs and how you pay."
    >
      <h2>Where we deliver</h2>
      <p>We deliver within Pakistan only.</p>

      <h2>Delivery cost</h2>
      <p>
        Delivery costs PKR {DELIVERY_FEE.toLocaleString("en-PK")}. It is free
        on orders of PKR {FREE_DELIVERY_FROM.toLocaleString("en-PK")} or more.
        You see the full total before you place your order.
      </p>

      <h2>Sales tax</h2>
      <p>
        {TAX_RATE}% sales tax is added to the product prices at checkout. There
        is no tax on delivery.
      </p>

      <h2>Payment</h2>
      <p>You pay in cash when your order arrives.</p>
    </InfoPage>
  );
}
