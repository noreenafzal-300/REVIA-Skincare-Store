import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How REVIA uses your personal information.",
};

export default function Page() {
  return (
    <InfoPage
      title="Privacy"
      lead="What we save about you, and why."
    >
      <h2>What we collect</h2>
      <p>
        When you order, we save your name, phone number, address, the products
        you ordered and, if you give it, your email address.
      </p>

      <h2>Why we collect it</h2>
      <p>We use it to prepare, deliver and answer questions about your order.</p>

      <h2>Where it is kept</h2>
      <p>
        Orders are stored in a protected database hosted by Supabase. Only the
        shop administrator can read them. Your shopping bag is saved only in
        your own browser.
      </p>

      <h2>Your choices</h2>
      <p>
        You can <Link href="/contact">contact us</Link> to ask what we have
        saved about you, or to ask us to correct or delete it.
      </p>
    </InfoPage>
  );
}
