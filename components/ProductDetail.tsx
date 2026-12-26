"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MAX_QUANTITY } from "@/lib/cart-limits";
import type { Product } from "@/lib/products";

type CartItem = {
  id: number;
  quantity: number;
};

// Reads the saved bag. A damaged bag is treated as empty.
function readCart(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("revia-cart") || "[]");

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        Number.isInteger(item?.id) &&
        Number.isInteger(item?.quantity) &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

export default function ProductDetail({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  function addToBag() {
    const cart = readCart();
    const isInBag = cart.some((item) => item.id === product.id);

    const updatedCart = isInBag
      ? cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
            : item
        )
      : [...cart, { id: product.id, quantity: 1 }];

    localStorage.setItem("revia-cart", JSON.stringify(updatedCart));
    setAdded(true);
  }

  return (
    <main className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-detail-image">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        <div className="product-detail-info">
          <p className="product-detail-category">
            REVIA / {product.category}
          </p>

          <h1>{product.name}</h1>

          <p className="product-detail-size">
            Size: {product.size}
          </p>

          <p className="product-detail-description">
            {product.description}
          </p>

          <div className="product-detail-price">
            <p>
              PKR {product.price.toLocaleString("en-PK")}
            </p>
          </div>

          <button
  className="product-add-button"
  onClick={addToBag}
>
  {added ? "ADDED TO BAG ✓" : "ADD TO BAG"}
</button>

<Link
  href="/checkout"
  className="product-checkout-button"
>
  PROCEED TO CHECKOUT →
</Link>



          <Link href="/#shop" className="product-back-link">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
