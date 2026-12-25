
"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { MAX_QUANTITY } from "@/lib/cart-limits";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  size: string;
};

type CartItem = {
  id: number;
  quantity: number;
};

function ProductDetailContent() {
  const params = useParams();
  const productId = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      if (!Number.isInteger(productId) || productId <= 0) {
        setError("Invalid product ID.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, price, image_url, category")
        .eq("id", productId)
        .single();

      if (error || !data) {
        setError("Product could not be found.");
        setLoading(false);
        return;
      }

      const sizeMap: Record<string, string> = {
        "Gentle Purifying Facial Cleanser": "200 ml",
        "Hyaluronic Acid Serum": "30 ml",
        "Advanced Hydrating Moisturizer": "50 ml",
        "Advanced Eye Cream": "15 ml",
      };

      setProduct({
        ...data,
        price: Number(data.price),
        image_url: encodeURI(data.image_url),
        size: sizeMap[data.name] || "",
      });

      setLoading(false);
    }

    fetchProduct();
  }, [productId]);

  function addToBag() {
    if (!product) return;

    try {
      const savedCart = localStorage.getItem("revia-cart");
      const cart: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

      const existingItem = cart.find(
        (item) => item.id === product.id
      );

      let updatedCart: CartItem[];

      if (existingItem) {
        updatedCart = cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
            : item
        );
      } else {
        updatedCart = [
          ...cart,
          { id: product.id, quantity: 1 },
        ];
      }

      localStorage.setItem(
        "revia-cart",
        JSON.stringify(updatedCart)
      );

      setAdded(true);
    } catch {
      alert("Unable to update your bag. Please try again.");
    }
  }

  if (loading) {
    return (
      <main className="product-not-found">
        <h1>Loading Product...</h1>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-not-found">
        <h1>Product Not Found</h1>
        <a href="/">Return to REVIA Homepage</a>
      </main>
    );
  }

  return (
    <main className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-detail-image">
          <Image
            src={product.image_url}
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

<a
  href="/checkout"
  className="product-checkout-button"
>
  PROCEED TO CHECKOUT →
</a>



          <a href="/" className="product-back-link">
            ← Continue Shopping
          </a>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="product-not-found">
          <h1>Loading Product...</h1>
        </main>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
