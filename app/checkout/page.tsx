
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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

type OrderResult = {
  orderId: number;
  totalAmount: number;
};

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    address: "",
  });

  useEffect(() => {
    async function loadCheckout() {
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
        }
      } catch {
        localStorage.removeItem("revia-cart");
      }

      const { data, error } = await (await import("@/lib/supabase")).supabase
        .from("products")
        .select("id, name, description, price, image_url, category")
        .order("id");

      if (error) {
        setMessage("Unable to load products. Please refresh the page.");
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

    loadCheckout();
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (cart.length === 0) {
      setMessage("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: form,
          paymentMethod,
          cart,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(
          result.error || "Unable to place your order. Please try again."
        );
        setSubmitting(false);
        return;
      }

      localStorage.removeItem("revia-cart");
      localStorage.removeItem("revia-checkout");

      setCart([]);

      setOrderResult({
        orderId: result.orderId,
        totalAmount: Number(result.totalAmount),
      });

    } catch {
      setMessage(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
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
      <main className="checkout-page">
        Loading checkout...
      </main>
    );
  }

  if (orderResult) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <h1>Thank You for Your Order!</h1>

          <p>
            Your REVIA order has been saved successfully.
          </p>

          <h2>
            Order ID: #{orderResult.orderId}
          </h2>

          <p>
            Order Total: PKR{" "}
            {orderResult.totalAmount.toLocaleString("en-PK")}
          </p>

          <p>
            Payment Method:{" "}
            {paymentMethod === "cod"
              ? "Cash on Delivery"
              : "Online Payment"}
          </p>

          {paymentMethod === "online" && (
            <p>
              Your order is recorded, but online payment is not
              available yet. No payment has been taken.
            </p>
          )}

          <p>
            Our team can now review your order.
          </p>

          <Link href="/" className="checkout-submit">
            BACK TO REVIA HOMEPAGE
          </Link>
        </div>
      </main>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <h1>Your bag is empty</h1>
          <p>Please add products before proceeding to checkout.</p>

          <Link href="/#shop" className="checkout-submit">
            CONTINUE SHOPPING
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-heading">
          <p className="eyebrow">REVIA / CHECKOUT</p>
          <h1>Complete Your Order</h1>
          <p>Please enter your delivery details below.</p>
        </div>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <section className="checkout-section">
              <h2>01. Contact Information</h2>

              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                required
              />

              <label htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 03XXXXXXXXX"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email address"
                value={form.email}
                onChange={handleChange}
              />
            </section>

            <section className="checkout-section">
              <h2>02. Delivery Information</h2>

              <label htmlFor="city">City *</label>
              <input
                id="city"
                name="city"
                type="text"
                placeholder="Enter your city"
                value={form.city}
                onChange={handleChange}
                required
              />

              <label htmlFor="address">
                Complete Delivery Address *
              </label>

              <textarea
                id="address"
                name="address"
                placeholder="House number, street, area and other details"
                value={form.address}
                onChange={handleChange}
                rows={4}
                required
              />
            </section>

            <section className="checkout-section">
              <h2>03. Payment Method</h2>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                />

                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                />

                <span>
                  <strong>Online Payment</strong>
                  <small>
                    Payment gateway integration pending.
                  </small>
                </span>
              </label>
            </section>

            <button
              type="submit"
              className="checkout-submit"
              disabled={submitting}
            >
              {submitting
                ? "PROCESSING YOUR ORDER..."
                : paymentMethod === "cod"
                  ? "PLACE COD ORDER"
                  : "PLACE ORDER"}
            </button>

            {message && (
              <p className="checkout-message" role="status">
                {message}
              </p>
            )}

            <p className="checkout-disclaimer">
              Your order details will be securely submitted to REVIA.
              Online payments are not yet enabled.
            </p>
          </form>

          <aside className="checkout-summary">
            <h2>Your Order</h2>

            {cartProducts.map((item) => (
              <div className="checkout-product" key={item.id}>
                <div className="checkout-product-image">
                  <Image
                    src={item.product.image_url}
                    alt={item.product.name}
                    fill
                    sizes="80px"
                  />

                  <span>{item.quantity}</span>
                </div>

                <div className="checkout-product-info">
                  <h3>{item.product.name}</h3>
                  <p>{item.product.size}</p>

                  <p>
                    PKR{" "}
                    {(
                      item.product.price * item.quantity
                    ).toLocaleString("en-PK")}
                  </p>
                </div>
              </div>
            ))}

            <div className="checkout-total">
              <span>Total Items</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="checkout-total">
              <span>Product Subtotal</span>
              <strong>
                PKR {subtotal.toLocaleString("en-PK")}
              </strong>
            </div>

            <div className="checkout-total">
              <span>Delivery Charges</span>
              <strong>To be confirmed</strong>
            </div>

            <p className="checkout-summary-note">
              Delivery charges are not included in the order total
              and will need to be confirmed separately.
            </p>

            <Link href="/cart" className="checkout-edit-cart">
              ← EDIT SHOPPING BAG
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
