
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCartAndProducts() {
      try {
        const savedCart = localStorage.getItem("revia-cart");

        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);

          if (Array.isArray(parsedCart)) {
            const validCart = parsedCart.filter(
              (item) =>
                Number.isInteger(item.id) &&
                item.id > 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );

                        setCart(validCart);
          }
        } else {
          setCart([]);
        }
      } catch {
        localStorage.removeItem("revia-cart");
      }

      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, price, image_url, category")
        .order("id");

      if (error) {
        setError("Unable to load products. Please refresh the page.");
        setLoaded(true);
        return;
      }

      const sizeMap: Record<string, string> = {
        "Gentle Purifying Facial Cleanser": "200 ml",
        "Hyaluronic Acid Serum": "30 ml",
        "Advanced Hydrating Moisturizer": "50 ml",
        "Advanced Eye Cream": "15 ml",
      };

      const formattedProducts: Product[] = (data || []).map(
        (product) => ({
          ...product,
          price: Number(product.price),
          image_url: encodeURI(product.image_url),
          size: sizeMap[product.name] || "",
        })
      );

      setProducts(formattedProducts);
      setLoaded(true);
    }

    loadCartAndProducts();
  }, []);

  function updateCart(updatedCart: CartItem[]) {
    setCart(updatedCart);
    localStorage.setItem("revia-cart", JSON.stringify(updatedCart));
  }

  function increaseQuantity(id: number) {
    const updatedCart = cart.map((item) =>
      item.id === id
           ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
        : item
    );

    updateCart(updatedCart);
  }

  function decreaseQuantity(id: number) {
    const updatedCart = cart
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0);

    updateCart(updatedCart);
  }

  function removeProduct(id: number) {
    const updatedCart = cart.filter((item) => item.id !== id);
    updateCart(updatedCart);
  }

  const cartProducts = cart
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.id),
    }))
    .filter(
      (item): item is CartItem & { product: Product } =>
        item.product !== undefined
    );
  const unavailableItems =
    products.length === 0
      ? []
      : cart.filter(
          (item) => !products.some((product) => product.id === item.id)
        );

  function removeUnavailableItems() {
    updateCart(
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

  if (!loaded) {
    return (
      <div className="cart-page">
        <p>Loading your bag...</p>
      </div>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-page-container">
        <p className="eyebrow">REVIA SHOPPING BAG</p>

        <h1>Your Shopping Bag</h1>

        <p className="cart-item-count">
          {totalItems} {totalItems === 1 ? "item" : "items"} in your bag
        </p>
        {unavailableItems.length > 0 && (
          <div className="checkout-message" role="alert">
            <p>Some products in your bag are no longer available.</p>
            <button
              type="button"
              className="cart-page-remove"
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
            <button onClick={() => window.location.reload()}>
              TRY AGAIN
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <h2>Your bag is currently empty.</h2>
            <p>Discover your skincare essentials with REVIA.</p>

            <Link href="/#shop" className="cart-shop-button">
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : cartProducts.length === 0 ? (
          <div className="cart-empty">
            <h2>Your products are unavailable.</h2>
            <p>Please check the products in your bag.</p>

            <Link href="/#shop" className="cart-shop-button">
              CONTINUE SHOPPING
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
                      <div className="cart-page-quantity">
                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                                               <button
                          onClick={() => increaseQuantity(item.id)}
                          disabled={item.quantity >= MAX_QUANTITY}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="cart-page-remove"
                        onClick={() => removeProduct(item.id)}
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
                <span>Calculated at checkout</span>
              </div>

              <div className="cart-summary-line">
                <strong>Subtotal</strong>
                <strong>
                  PKR {subtotal.toLocaleString("en-PK")}
                </strong>
              </div>

              <p className="cart-summary-note">
                Delivery charges will be confirmed at checkout.
              </p>

              <Link
                href="/checkout"
                className="cart-checkout-button"
              >
                PROCEED TO CHECKOUT
              </Link>

              <Link href="/#shop" className="cart-continue-link">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
