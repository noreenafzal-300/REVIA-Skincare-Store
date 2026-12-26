"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PRODUCT_SIZES } from "@/lib/product-sizes";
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

type CartItem = {
  id: number;
  quantity: number;
};

type OrderResult = {
  orderId: number;
  totalAmount: number;
  deliveryFee: number;
  createdAt: string;
};

type CheckoutForm = {
  fullName: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  country: string;
  city: string;
  postalCode: string;
  address: string;
  billingAddress: string;
};

// Turns 0300 1234567, +92 300 1234567 or 0092 300 1234567 into 3001234567.
function cleanPhone(value: string) {
  let digits = value.replace(/[^0-9]/g, "").replace(/^0+/, "");

  if (digits.length > 10 && digits.startsWith("92")) {
    digits = digits.slice(2).replace(/^0+/, "");
  }

  return digits.slice(0, 10);
}

// Shows the order time in Pakistan, wherever the customer is.
function formatOrderDate(value: string) {
  const date = new Date(value);

  const day = date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Karachi",
    dateStyle: "long",
  });

  const time = date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
  });

  return { day, time: `${time} PKT` };
}

function PakistanFlag() {
  return (
    <svg
      viewBox="0 0 900 600"
      width="24"
      height="16"
      aria-hidden="true"
      className="shrink-0 border border-[#d9dce0]"
    >
      <rect width="900" height="600" fill="#ffffff" />
      <rect x="225" width="675" height="600" fill="#01411c" />
      <circle cx="562" cy="300" r="180" fill="#ffffff" />
      <circle cx="608" cy="258" r="166" fill="#01411c" />
      <polygon
        points="712,152 692,192 723,224 679,217 658,257 651,213 607,206 647,185 640,141 672,172"
        fill="#ffffff"
      />
    </svg>
  );
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    country: "Pakistan",
    city: "",
    postalCode: "",
    address: "",
    billingAddress: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [billingSameAsShipping, setBillingSameAsShipping] =
    useState(true);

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

      try {
        const { data, error } = await (
          await import("@/lib/supabase")
        ).supabase
          .from("products")
          .select("id, name, description, price, image_url, category")
          .order("id");

        if (error) {
          setMessage("Unable to load products. Please refresh the page.");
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
      } catch {
        setMessage("Unable to connect to the product database.");
      } finally {
        setLoaded(true);
      }
    }

    loadCheckout();

    return () => {
      setOrderResult(null);
    };
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value: originalValue } = event.target;

    let value = originalValue;
    let error = "";

    if (
      name === "firstName" ||
      name === "lastName" ||
      name === "city"
    ) {
      value = originalValue.replace(/[^\p{L}\p{M}\s'-]/gu, "");

      if (value !== originalValue) {
        error = "Please use letters only.";
      }
    }

    if (name === "phone") {
      value = cleanPhone(originalValue);

      if (/[^0-9+()\s-]/.test(originalValue)) {
        error = "Please enter numbers only.";
      }
    }

    if (name === "postalCode") {
      value = originalValue.replace(/[^0-9]/g, "").slice(0, 10);

      if (value !== originalValue) {
        error = "Please enter numbers only.";
      }
    }

    if (name === "email") {
      value = originalValue.replace(/[^a-zA-Z0-9@._%+-]/g, "");

      if (value !== originalValue) {
        error = "Please use valid email characters only.";
      } else if (value.split("@").length > 2) {
        error = "Email can contain only one @ symbol.";
      }
    }

    setForm((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      };

      if (name === "firstName" || name === "lastName") {
        updated.fullName =
          `${updated.firstName} ${updated.lastName}`.trim();
      }

      return updated;
    });

    setErrors((previous) => ({
      ...previous,
      [name]: error,
    }));
  }

  function validateEmail() {
    const email = form.email.trim();

    if (
      email &&
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
    ) {
      setErrors((previous) => ({
        ...previous,
        email: "Please enter a valid email address.",
      }));
    } else {
      setErrors((previous) => ({
        ...previous,
        email: "",
      }));
    }
  }

  function showError(name: string) {
    return errors[name] ? (
      <p className="checkout-error">{errors[name]}</p>
    ) : null;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    const newErrors: Record<string, string> = {};

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!/^3[0-9]{9}$/.test(form.phone)) {
      newErrors.phone =
        "Enter a valid Pakistani mobile number, such as 300 1234567.";
    }

    if (
      form.email.trim() &&
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        form.email.trim()
      )
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!form.postalCode.trim()) {
      newErrors.postalCode = "Postal code is required.";
    }

    if (!form.address.trim()) {
      newErrors.address = "Delivery address is required.";
    }

    if (!billingSameAsShipping && !form.billingAddress.trim()) {
      newErrors.billingAddress = "Billing address is required.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setMessage("Please correct the highlighted fields.");
      return;
    }

    if (cart.length === 0) {
      setMessage("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const customer: CheckoutForm & {
        billingSameAsShipping: boolean;
      } = {
        ...form,
        phone: `0${form.phone}`,
        fullName: `${form.firstName} ${form.lastName}`.trim(),
        billingAddress: billingSameAsShipping
          ? form.address
          : form.billingAddress,
        billingSameAsShipping,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          paymentMethod: "cod",
          cart,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (Array.isArray(result.missingProductIds)) {
          setProducts((previous) =>
            previous.filter(
              (product) => !result.missingProductIds.includes(product.id)
            )
          );
        }

        setMessage(
          result.error || "Unable to place your order. Please try again."
        );
        return;
      }

      localStorage.removeItem("revia-cart");
      localStorage.removeItem("revia-checkout");

      setCart([]);

      setOrderResult({
        orderId: result.orderId,
        totalAmount: Number(result.totalAmount),
        deliveryFee: Number(result.deliveryFee) || 0,
        createdAt: result.createdAt || new Date().toISOString(),
      });
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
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

  const unavailableItems =
    products.length === 0
      ? []
      : cart.filter(
          (item) => !products.some((product) => product.id === item.id)
        );

  function removeUnavailableItems() {
    const updatedCart = cart.filter((item) =>
      products.some((product) => product.id === item.id)
    );

    setCart(updatedCart);
    localStorage.setItem("revia-cart", JSON.stringify(updatedCart));
    setMessage("");
  }

  const totalItems = cartProducts.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartProducts.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const deliveryFee = getDeliveryFee(subtotal);

  if (!loaded) {
    return (
      <main className="checkout-page">
        <div className="checkout-loading">Loading your checkout...</div>
      </main>
    );
  }

  if (orderResult) {
    const orderDate = formatOrderDate(orderResult.createdAt);

    return (
      <main className="checkout-page">
        <div className="checkout-success">
          <p className="eyebrow">REVIA / ORDER CONFIRMATION</p>
          <h1>Thank You for Your Order!</h1>
          <p>Your REVIA order has been saved successfully.</p>

          <div className="checkout-success-details">
            <p>
              Order ID: <strong>#{orderResult.orderId}</strong>
            </p>
            <p>
              Order Date: <strong>{orderDate.day}</strong>
            </p>
            <p>
              Order Time: <strong>{orderDate.time}</strong>
            </p>
            <p>
              Delivery:{" "}
              <strong>{formatDeliveryFee(orderResult.deliveryFee)}</strong>
            </p>
            <p>
              Order Total:{" "}
              <strong>
                PKR {orderResult.totalAmount.toLocaleString("en-PK")}
              </strong>
            </p>
            <p>
              Payment Method: <strong>Cash on Delivery</strong>
            </p>
          </div>

          <p>Our team can now review your order.</p>

          <Link href="/" className="checkout-submit">
            BACK TO REVIA HOMEPAGE
          </Link>
        </div>
      </main>
    );
  }

  if (cart.length > 0 && products.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <p className="eyebrow">REVIA / CHECKOUT</p>
          <h1>We could not load your products</h1>
          <p>Your bag is safe. Please check your connection and try again.</p>

          <button
            type="button"
            className="checkout-submit"
            onClick={() => window.location.reload()}
          >
            TRY AGAIN
          </button>
        </div>
      </main>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <p className="eyebrow">REVIA / SHOPPING BAG</p>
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
        <header className="checkout-heading">
          <p className="eyebrow">REVIA / SECURE CHECKOUT</p>
          <h1>Complete Your Order</h1>
          <p>Almost there. Enter your details to complete your purchase.</p>
        </header>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span>01</span>
                <div>
                  <h2>Contact</h2>
                  <p>How can we contact you about your order?</p>
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="email">Email address (optional)</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={validateEmail}
                  autoComplete="email"
                />
                {showError("email")}
              </div>

              <div className="checkout-field">
                <label htmlFor="phone">Mobile number *</label>
                <div className="flex">
                  <span
                    id="phone-country-code"
                    className="flex shrink-0 items-center gap-2 rounded-l-[3px] border border-r-0 border-[#d9dce0] bg-[#f5f4f0] px-3 text-[13px] font-semibold text-[#142b49]"
                  >
                    <PakistanFlag />
                    <span className="sr-only">Pakistan</span>
                    +92
                  </span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="300 1234567"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                    autoComplete="tel"
                    aria-describedby="phone-country-code"
                    className="rounded-l-none!"
                    required
                  />
                </div>
                {showError("phone")}
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span>02</span>
                <div>
                  <h2>Delivery</h2>
                  <p>Enter the address where you would like your order delivered.</p>
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="country">Country / Region</label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  value="Pakistan"
                  readOnly
                />
              </div>

              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="firstName">First name *</label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    placeholder="First name"
                    value={form.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    maxLength={50}
                    required
                  />
                  {showError("firstName")}
                </div>

                <div className="checkout-field">
                  <label htmlFor="lastName">Last name *</label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    maxLength={50}
                    required
                  />
                  {showError("lastName")}
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="address">Street address *</label>
                <textarea
                  id="address"
                  name="address"
                  placeholder="House number, street, area and other details"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  autoComplete="street-address"
                  required
                />
                {showError("address")}
              </div>

              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="city">City *</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Your city"
                    value={form.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                    maxLength={60}
                    required
                  />
                  {showError("city")}
                </div>

                <div className="checkout-field">
                  <label htmlFor="postalCode">Postal code *</label>
                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    inputMode="numeric"
                    placeholder="Postal code"
                    value={form.postalCode}
                    onChange={handleChange}
                    autoComplete="postal-code"
                    maxLength={10}
                    required
                  />
                  {showError("postalCode")}
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span>03</span>
                <div>
                  <h2>Delivery method</h2>
                  <p>We deliver across Pakistan.</p>
                </div>
              </div>

              <div className="checkout-choice checkout-choice-selected">
                <div>
                  <strong>Standard delivery</strong>
                  <small>
                    Free on orders of PKR{" "}
                    {FREE_DELIVERY_FROM.toLocaleString("en-PK")} or more.
                  </small>
                </div>
                <strong>{formatDeliveryFee(deliveryFee)}</strong>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span>04</span>
                <div>
                  <h2>Payment</h2>
                  <p>Choose how you would like to pay.</p>
                </div>
              </div>

              <div className="checkout-choice checkout-choice-selected">
                <div className="checkout-payment-label">
                  <span className="checkout-radio-dot" />
                  <div>
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives.</small>
                  </div>
                </div>
                <span className="checkout-cod-tag">COD</span>
              </div>

              <p className="checkout-payment-note">
                No online payment is required at checkout.
              </p>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span>05</span>
                <div>
                  <h2>Billing address</h2>
                  <p>Where should the billing details be associated?</p>
                </div>
              </div>

              <label className="checkout-radio-option">
                <input
                  type="radio"
                  name="billingAddressChoice"
                  checked={billingSameAsShipping}
                  onChange={() => setBillingSameAsShipping(true)}
                />
                <span>Same as shipping address</span>
              </label>

              <label className="checkout-radio-option">
                <input
                  type="radio"
                  name="billingAddressChoice"
                  checked={!billingSameAsShipping}
                  onChange={() => setBillingSameAsShipping(false)}
                />
                <span>Use a different billing address</span>
              </label>

              {!billingSameAsShipping && (
                <div className="checkout-field checkout-billing-field">
                  <label htmlFor="billingAddress">Billing address *</label>
                  <textarea
                    id="billingAddress"
                    name="billingAddress"
                    placeholder="Enter your billing address"
                    value={form.billingAddress}
                    onChange={handleChange}
                    rows={3}
                    required
                  />
                  {showError("billingAddress")}
                </div>
              )}
            </section>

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

            {message && (
              <p className="checkout-message" role="alert">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="checkout-submit"
              disabled={submitting}
            >
              {submitting ? "PLACING YOUR ORDER..." : "COMPLETE ORDER"}
            </button>

            <p className="checkout-disclaimer">
              Your order details will be submitted securely to REVIA.
              Payment is by Cash on Delivery.
            </p>
          </form>

          <aside className="checkout-summary">
            <h2>Order summary</h2>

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
                  <strong>
                    PKR{" "}
                    {(item.product.price * item.quantity).toLocaleString(
                      "en-PK"
                    )}
                  </strong>
                </div>
              </div>
            ))}

            <div className="checkout-total">
              <span>Items</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="checkout-total">
              <span>Subtotal</span>
              <strong>PKR {subtotal.toLocaleString("en-PK")}</strong>
            </div>

            <div className="checkout-total">
              <span>Delivery</span>
              <strong>{formatDeliveryFee(deliveryFee)}</strong>
            </div>

            <div className="checkout-grand-total">
              <span>Total</span>
              <strong>
                PKR {(subtotal + deliveryFee).toLocaleString("en-PK")}
              </strong>
            </div>

            <p className="checkout-summary-note">
              You pay this amount in cash when your order arrives.
            </p>

            <Link href="/cart" className="checkout-edit-cart">
              ← RETURN TO SHOPPING BAG
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}