"use client";

import {
  Banknote,
  Droplets,
  Heart,
  Layers,
  Leaf,
  RotateCcw,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useShop } from "@/components/BagProvider";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "@/lib/delivery";

const PROMISES = [
  {
    icon: Banknote,
    title: "Cash on Delivery",
    text: "Pay when your order arrives.",
  },
  {
    icon: Truck,
    title: `Free delivery from PKR ${FREE_DELIVERY_FROM.toLocaleString("en-PK")}`,
    text: `PKR ${DELIVERY_FEE.toLocaleString("en-PK")} on smaller orders.`,
  },
  {
    icon: RotateCcw,
    title: "Damaged or wrong item?",
    text: "Tell us within 7 days of delivery.",
  },
];

const EXPERIENCES = [
  {
    icon: Leaf,
    title: "Thoughtful Skincare",
    text: "Discover skincare designed with care, quality and attention to your skin.",
  },
  {
    icon: Droplets,
    title: "Everyday Hydration",
    text: "Keep your skin feeling fresh, nourished and beautifully hydrated.",
  },
  {
    icon: Layers,
    title: "Thoughtful Essentials",
    text: "Explore carefully selected essentials for your everyday skincare ritual.",
  },
  {
    icon: Heart,
    title: "A Ritual of Self-Care",
    text: "Make every skincare moment a relaxing experience of self-care.",
  },
];

export default function HomePage() {
  const { products, productsChecked, refreshProducts } = useShop();

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  return (
    <main>
      <HeroSlider products={products} />

      <ul className="promises">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={24} strokeWidth={1.3} aria-hidden="true" />
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </li>
        ))}
      </ul>

      <section className="intro-section" id="about">
        <h1>Skincare Backed by Science.</h1>
        <div>
          <p className="intro-lead">Pure Care. Natural Radiance.</p>
          <p>
            REVIA is a small collection with a clear purpose: cleanse, treat,
            hydrate and care for the delicate skin around your eyes. Four
            essentials that work together, morning and evening.
          </p>
        </div>
      </section>

      <section className="products-section" id="shop">
        <div className="section-heading">
          <h2>Our Skincare Collection</h2>
          <p>Discover the REVIA skincare essentials.</p>
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="products-message" role="status">
            {productsChecked
              ? "Products are currently unavailable. Please try again later."
              : "Loading REVIA products..."}
          </p>
        )}

        <p className="price-note">
          Prices are displayed in Pakistani Rupees (PKR).
        </p>
      </section>

      <section className="experience-section" id="experience">
        <Image
          src="/images/revia-hero-5.webp"
          alt="A person with closed eyes applying REVIA cream to their cheeks"
          fill
          sizes="(max-width: 900px) 180vw, 100vw"
          className="experience-image"
        />

        <div className="experience-content">
          <h2>The REVIA Experience</h2>
          <p className="experience-lead">
            More than skincare: confidence, care and timeless beauty.
          </p>

          <ul>
            {EXPERIENCES.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={26} strokeWidth={1.2} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="philosophy-section" id="philosophy">
        <div className="philosophy-copy">
          <p className="eyebrow">Our philosophy</p>
          <h2>The REVIA Approach</h2>
          <p>Thoughtful Skincare. Refined Essentials.</p>
        </div>
        <Image
          src="/images/revia-approach-clean.webp"
          alt="The REVIA skincare collection on a marble stand"
          width={1536}
          height={1024}
          sizes="(max-width: 900px) 160vw, 100vw"
          className="philosophy-image"
        />
      </section>

      <section className="contact-section">
        <h2>We Would Love to Hear From You</h2>
        <div>
          <p>
            Do you have a question about a product or your order? Get in touch.
          </p>
          <Link href="/contact" className="button newsletter-link">
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
