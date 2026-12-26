"use client";

import { Banknote, Check, RotateCcw, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/BagProvider";
import ProductCard from "@/components/ProductCard";
import Accordion from "@/components/ui/accordion";
import type { AccordionSection } from "@/components/ui/accordion";
import QuantityControl from "@/components/ui/quantity-control";
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "@/lib/delivery";
import { PRODUCT_DETAILS } from "@/lib/product-details";
import type { Product } from "@/lib/products";

export default function ProductDetail({
  product,
  otherProducts,
}: {
  product: Product;
  otherProducts: Product[];
}) {
  const { addToBag } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const details = PRODUCT_DETAILS[product.name];
  const sections: AccordionSection[] = [];

  if (details) {
    sections.push(
      {
        title: "Benefits",
        content: (
          <ul className="check-list">
            {details.benefits.map((benefit) => (
              <li key={benefit}>
                <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
        ),
      },
      {
        title: "How to use",
        content: (
          <p>
            {details.howToUse} If your skin is sensitive, try a small area
            first.
          </p>
        ),
      }
    );
  }

  sections.push({
    title: "Delivery and returns",
    content: (
      <p>
        We deliver within Pakistan for PKR{" "}
        {DELIVERY_FEE.toLocaleString("en-PK")}, or free from PKR{" "}
        {FREE_DELIVERY_FROM.toLocaleString("en-PK")}. Read more about{" "}
        <Link href="/delivery">delivery</Link> and{" "}
        <Link href="/returns">returns</Link>.
      </p>
    ),
  });

  return (
    <main className="product-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/#shop">Shop</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail-container">
        <div className="product-detail-gallery">
          <div className="product-detail-image">
            <Image
              src={product.image}
              alt={product.name}
              fill
              preload
              sizes="(max-width: 900px) 100vw, 55vw"
            />
          </div>
        </div>

        <div className="product-detail-info">
          <p className="product-category">
            {[product.category, product.size].filter(Boolean).join(", ")}
          </p>

          <h1>{product.name}</h1>

          <p className="product-detail-price">
            PKR {product.price.toLocaleString("en-PK")}
          </p>

          <p className="product-detail-description">{product.description}</p>

          <div className="product-detail-buy">
            <QuantityControl
              name={product.name}
              quantity={quantity}
              min={1}
              onChange={setQuantity}
            />
            <button
              type="button"
              className="button product-add-button"
              onClick={() => {
                addToBag(product.id, quantity);
                setAdded(true);
              }}
            >
              {added ? "Added to bag" : "Add to bag"}
              {added && <Check size={18} strokeWidth={1.75} aria-hidden="true" />}
            </button>
          </div>

          <Link
            href="/checkout"
            className="button button-outline product-checkout-button"
          >
            Proceed to checkout
          </Link>

          <ul className="product-facts">
            <li>
              <Banknote size={20} strokeWidth={1.3} aria-hidden="true" />
              Cash on Delivery
            </li>
            <li>
              <Truck size={20} strokeWidth={1.3} aria-hidden="true" />
              Delivered across Pakistan
            </li>
            <li>
              <RotateCcw size={20} strokeWidth={1.3} aria-hidden="true" />
              Help within 7 days if an item is damaged
            </li>
          </ul>

          <Accordion sections={sections} />
        </div>
      </div>

      {otherProducts.length > 0 && (
        <section className="related-products">
          <h2>Complete Your Ritual</h2>
          <div className="product-grid product-grid-three">
            {otherProducts.slice(0, 3).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
