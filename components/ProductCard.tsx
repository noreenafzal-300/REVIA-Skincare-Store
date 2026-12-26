"use client";

import Image from "next/image";
import Link from "next/link";
import { useShop } from "@/components/BagProvider";
import type { Product } from "@/lib/products";

export default function ProductCard({ product }: { product: Product }) {
  const { addToBag } = useShop();
  const href = `/products/${product.id}`;

  return (
    <article className="product-card">
      <Link
        href={href}
        className="product-image-wrap"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="product-image"
        />
      </Link>

      <div className="product-info">
        <p className="product-category">
          {[product.category, product.size].filter(Boolean).join(", ")}
        </p>
        <h3>
          <Link href={href} className="product-name-link">
            {product.name}
          </Link>
        </h3>
        <p className="product-description">{product.description}</p>
        <p className="product-price">
          PKR {product.price.toLocaleString("en-PK")}
        </p>
        <button
          className="button button-outline product-button"
          type="button"
          onClick={() => addToBag(product.id)}
          aria-label={`Add ${product.name} to bag`}
        >
          Add to bag
        </button>
      </div>
    </article>
  );
}
