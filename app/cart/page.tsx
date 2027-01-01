"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import QuantityControl from "@/components/ui/quantity-control";
import { saveBag, useBag } from "@/lib/bag";
import type { BagItem } from "@/lib/bag";
import { PRODUCT_SIZES } from "@/lib/product-sizes";
import { TAX_RATE } from "@/lib/tax";
import { FREE_DELIVERY_FROM, formatDeliveryFee, getDeliveryFee } from "@/lib/delivery";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  size: string;
};

export default function CartPage() {
  const cart = useBag();
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCartAndProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, price, image_url, category")
        .order("id");

      if (error) {
        setError("Unable to load products. Please refresh the page.");
        setLoaded(true);
        return;
      }

      const formattedProducts: Product[] = (data || []).map(
        (product) => ({
          ...product,
          price: Number(product.price),
          image_url: encodeURI(product.image_url),
          size: PRODUCT_SIZES[product.name] || "",
        })
      );

      setProducts(formattedProducts);
      setLoaded(true);
    }

    loadCartAndProducts();
  }, []);

  function changeQuantity(id: number, quantity: number) {
    saveBag(
      cart
        .map((item) => (item.id === id ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  const cartProducts = cart
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.id),
    }))
    .filter(
      (item): item is BagItem & { product: Product } =>
        item.product !== undefined
    );

  const unavailableItems =
    products.length === 0
      ? []
      : cart.filter(
          (item) => !products.some((product) => product.id === item.id)
        );

  function removeUnavailableItems() {
    saveBag(
      cart.filter((item) =>
        products.some((product) => product.id === item.id)
      )
    );
  }

  const totalItems = cartProducts.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartProducts.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  const deliveryFee = getDeliveryFee(subtotal);

  if (!loaded) {
    return (
      <main className="cart-page" aria-busy="true">
        <p role="status">Loading your bag...</p>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-page-container">
        <h1>Your Shopping Bag</h1>

        <p className="cart-item-count">
          {error
            ? "Your bag is safe."
            : `${totalItems} ${totalItems === 1 ? "item" : "items"} in your bag`}
        </p>

        {unavailableItems.length > 0 && (
          <div className="checkout-message" role="alert">
            <p>Some products in your bag are no longer available.</p>
            <button
              type="button"
              className="text-button"
              onClick={removeUnavailableItems}
            >
              Remove unavailable products
            </button>
          </div>
        )}

        {error ? (
          <div className="cart-empty">
            <h2>Something went wrong.</h2>
            <p>{error}</p>
            <button
              type="button"
              className="button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <h2>Your bag is currently empty.</h2>
            <p>Discover your skincare essentials with REVIA.</p>

            <Link href="/#shop" className="button">
              Continue shopping
            </Link>
          </div>
        ) : cartProducts.length === 0 ? (
          <div className="cart-empty">
            <h2>Your products are unavailable.</h2>
            <p>Please check the products in your bag.</p>

            <Link href="/#shop" className="button">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="cart-page-layout">
            <div className="cart-page-items">
              {cartProducts.map((item) => (
                <div className="cart-page-item" key={item.id}>
                  <div className="cart-page-image">
                    <Image
                      src={item.product.image_url}
                      alt={item.product.name}
                      fill
                      sizes="120px"
                    />
                  </div>

                  <div className="cart-page-details">
                    <h3>{item.product.name}</h3>

                    <p>{item.product.size}</p>

                    <p className="cart-price-pending">
                      PKR {item.product.price.toLocaleString("en-PK")}
                    </p>

                    <p>
                      Total: PKR{" "}
                      {(item.product.price * item.quantity).toLocaleString("en-PK")}
                    </p>

                    <div className="cart-page-actions">
                      <QuantityControl
                        name={item.product.name}
                        quantity={item.quantity}
                        onChange={(quantity) =>
                          changeQuantity(item.id, quantity)
                        }
                      />

                      <button
                        type="button"
                        className="text-button"
                        onClick={() => changeQuantity(item.id, 0)}
                        aria-label={`Remove ${item.product.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="cart-page-summary">
              <h2>Order Summary</h2>

              <div className="cart-summary-line">
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>

              <div className="cart-summary-line">
                <span>Product Prices</span>
                <span>
                  PKR {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <div className="cart-summary-line">
                <span>Delivery</span>
                <span>{formatDeliveryFee(deliveryFee)}</span>
              </div>

              <div className="cart-summary-line">
                <strong>Total before tax</strong>
                <strong>
                  PKR {(subtotal + deliveryFee).toLocaleString("en-PK")}
                </strong>
              </div>

              <p className="cart-summary-note">
                {TAX_RATE}% sales tax is added at checkout.
              </p>

              <p className="cart-summary-note">
                Free delivery on orders of PKR{" "}
                {FREE_DELIVERY_FROM.toLocaleString("en-PK")} or more.
              </p>

              <Link
                href="/checkout"
                className="button cart-checkout-button"
              >
                Proceed to checkout
              </Link>

              <Link href="/#shop" className="cart-continue-link">
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
