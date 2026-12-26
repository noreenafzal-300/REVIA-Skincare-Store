
"use client";

import { supabase } from "@/lib/supabase";
import { MAX_QUANTITY } from "@/lib/cart-limits";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PRODUCT_SIZES } from "@/lib/product-sizes";
import type { Product } from "@/lib/products";


const banners = [
  "/images/revia-banner-1.webp",
  // "/images/revia-banner-2.webp",
  "/images/revia-banner-3.webp",
  "/images/revia-banner-4.webp",
  "/images/revia-banner-5.webp",
];


type CartItem = {
  id: number;
  quantity: number;
};

export default function HomePage({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  // 1. Load Products from Supabase
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, name, description, price, image_url, category")
          .order("id");

        if (error) {
          console.error("Products loading error:", error.message);
          return;
        }

        const formattedProducts: Product[] = (data || []).map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          size: PRODUCT_SIZES[item.name] || "",
          image: encodeURI(item.image_url),
          description: item.description || "",
          price: Number(item.price),
        }));

        setProducts(formattedProducts);
      } catch (error) {
        console.error("Unexpected product error:", error);
      } finally {
        setProductsLoaded(true);
      }
    };

    loadProducts();
  }, []);

  // 2. Automatic Banner Slider
  useEffect(() => {
    const prefersLessMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (sliderPaused || prefersLessMotion) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [sliderPaused]);

  // 3. Restore Saved Cart After Products Load
  useEffect(() => {
    if (!productsLoaded) return;

    try {
      const savedCart = localStorage.getItem("revia-cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const validCart = parsedCart.filter(
            (item) =>
              Number.isInteger(item.id) &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0 &&
              (products.length === 0 ||
                products.some((product) => product.id === item.id))
          );

          setCart(validCart);
        }
      } else {
        setCart([]);
      }
    } catch {
      localStorage.removeItem("revia-cart");
    }

    setCartLoaded(true);

    return () => {
      setCartLoaded(false);
    };
  }, [productsLoaded, products]);

  // 4. Save Cart Whenever It Changes
  useEffect(() => {
    if (cartLoaded) {
      localStorage.setItem("revia-cart", JSON.stringify(cart));
    }
  }, [cart, cartLoaded]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  // Keyboard support for the bag drawer
  useEffect(() => {
    const drawer = drawerRef.current;

    if (!cartOpen || !drawer) return;

    const openedFrom = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    drawer.querySelector<HTMLElement>("button")?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const items = drawer.querySelectorAll<HTMLElement>(
        "a[href], button:not(:disabled)"
      );
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      openedFrom?.focus();
    };
  }, [cartOpen]);

  // 5. Add Product to Cart
  const addToCart = (productId: number) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.id === productId);

      if (existing) {
        return previous.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
            : item
        );
      }

      return [...previous, { id: productId, quantity: 1 }];
    });

    setCartOpen(true);
  };

  // 6. Update Product Quantity
  const updateQuantity = (productId: number, change: number) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(item.quantity + change, MAX_QUANTITY) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // 7. Remove Product from Cart
  const removeFromCart = (productId: number) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  // 8. Slider Controls
  const previousSlide = () => {
    setCurrentSlide(
      (previous) => (previous - 1 + banners.length) % banners.length
    );
  };

  const nextSlide = () => {
    setCurrentSlide((previous) => (previous + 1) % banners.length);
  };

  return (
    <>
      <div className="announcement">
        ADVANCED SKINCARE FOR HEALTHIER-LOOKING SKIN
      </div>

      <header className="site-header">
        <a href="#home" className="brand">
          <Image
            src="/images/revia-logo.webp"
            alt="REVIA Skincare"
            width={150}
            height={110}
            priority
            className="logo-image"
          />
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          type="button"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <Link href="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="bag-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag, ${cartCount} items`}
          >
            Bag ({cartCount})
          </button>
        </div>
      </header>

      {/* Shopping Cart Drawer */}
      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <aside
            ref={drawerRef}
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
            aria-label="Shopping bag"
          >
            <div className="cart-heading">
              <div>
                <p className="eyebrow">YOUR REVIA SELECTION</p>
                <h2>Your Shopping Bag</h2>
              </div>

              <button
                className="cart-close"
                onClick={() => setCartOpen(false)}
                type="button"
                aria-label="Close shopping bag"
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <p>Your bag is currently empty.</p>
                <button
                  className="continue-shopping"
                  onClick={() => setCartOpen(false)}
                  type="button"
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => {
                    const product = products.find(
                      (entry) => entry.id === item.id
                    );

                    if (!product) return null;

                    return (
                      <div className="cart-item" key={item.id}>
                        <div className="cart-item-image">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="90px"
                          />
                        </div>

                        <div className="cart-item-details">
                          <h3>{product.name}</h3>
                          <p>{product.size}</p>
                          <p>
                            PKR{" "}
                            {(product.price * item.quantity).toLocaleString(
                              "en-PK"
                            )}
                          </p>

                          <div className="quantity-control">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label={`Decrease ${product.name} quantity`}
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              disabled={item.quantity >= MAX_QUANTITY}
                              aria-label={`Increase ${product.name} quantity`}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="remove-item"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="cart-summary">
                  <p>
                    <span>Total items</span>
                    <strong>{cartCount}</strong>
                  </p>

                  <p>
                    <span>Subtotal</span>
                    <strong>PKR {subtotal.toLocaleString("en-PK")}</strong>
                  </p>

                  <p className="cart-price-note">
                    Delivery is added at checkout.
                  </p>
<Link
  href="/cart"
  className="cart-view-button"
  onClick={() => setCartOpen(false)}
>
  VIEW CART
</Link>
                <Link
  href="/checkout"
  className="cart-checkout-button"
  onClick={() => setCartOpen(false)}
>
  PROCEED TO CHECKOUT
</Link>

<button
  className="continue-shopping"
  type="button"
  onClick={() => setCartOpen(false)}
>
  CONTINUE SHOPPING
</button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <main>
        {/* Banner Slider */}
        <section className="banner-slider" id="home">
          {banners.map((banner, index) => (
            <Image
              key={banner}
              src={banner}
              alt={`REVIA skincare campaign ${index + 1}`}
              fill
              priority={index === 0}
              sizes="100vw"
              className={`banner-image ${
                currentSlide === index ? "active-banner" : ""
              }`}
            />
          ))}

          <Link
            href="#shop"
            className="banner-link"
            aria-label="Shop the REVIA collection"
          />

          <button
            className="slider-arrow slider-prev"
            onClick={previousSlide}
            aria-label="Previous banner"
            type="button"
          >
            ‹
          </button>

          <button
            className="slider-arrow slider-next"
            onClick={nextSlide}
            aria-label="Next banner"
            type="button"
          >
            ›
          </button>

          <button
            className="slider-pause"
            onClick={() => setSliderPaused(!sliderPaused)}
            type="button"
          >
            {sliderPaused ? "Play" : "Pause"}
          </button>

          <div className="slider-dots">
            {banners.map((banner, index) => (
              <button
                key={banner}
                type="button"
                aria-label={`Show banner ${index + 1}`}
                className={`slider-dot ${
                  currentSlide === index ? "is-active" : ""
                }`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </section>

        {/* Introduction */}
        <section className="intro-section" id="about">
          <p className="eyebrow">WELCOME TO REVIA</p>
          <h1>Skincare Backed by Science.</h1>
          <p className="intro-copy">Pure Care. Natural Radiance.</p>
        </section>

        {/* Categories */}
       
{/* The REVIA Experience */}

{/* The REVIA Experience */}
<section className="experience-section" id="experience">
  <div className="experience-container">

    <div className="experience-heading">
      <span className="experience-eyebrow">REVIA</span>

      <h2>The REVIA Experience</h2>

      <p>
        More than skincare — it’s a lifestyle of confidence,
        care and timeless beauty.
      </p>
    </div>

    <div className="experience-grid">

      <div className="experience-card" tabIndex={0}>
        <div className="experience-card-inner">
          <div className="experience-card-front">
            <div className="experience-icon">♧</div>
            <h3>Thoughtful Skincare</h3>
            <p>Care beyond hydration.</p>
            <span className="experience-arrow">→</span>
          </div>

          <div className="experience-card-back">
            <h3>Thoughtful Skincare</h3>
            <p>
              Discover skincare designed with care,
              quality and attention to your skin.
            </p>
          </div>
        </div>
      </div>

      <div className="experience-card" tabIndex={0}>
        <div className="experience-card-inner">
          <div className="experience-card-front">
            <div className="experience-icon">◉</div>
            <h3>Everyday Hydration</h3>
            <p>All-day natural radiance.</p>
            <span className="experience-arrow">→</span>
          </div>

          <div className="experience-card-back">
            <h3>Everyday Hydration</h3>
            <p>
              Keep your skin feeling fresh,
              nourished and beautifully hydrated.
            </p>
          </div>
        </div>
      </div>

      <div className="experience-card" tabIndex={0}>
        <div className="experience-card-inner">
          <div className="experience-card-front">
            <div className="experience-icon">◇</div>
            <h3>Thoughtful Essentials</h3>
            <p>Elevate your routine.</p>
            <span className="experience-arrow">→</span>
          </div>

          <div className="experience-card-back">
            <h3>Thoughtful Essentials</h3>
            <p>
              Explore carefully selected essentials
              for your everyday skincare ritual.
            </p>
          </div>
        </div>
      </div>

      <div className="experience-card" tabIndex={0}>
        <div className="experience-card-inner">
          <div className="experience-card-front">
            <div className="experience-icon">♡</div>
            <h3>A Ritual of Self-Care</h3>
            <p>Because you deserve it.</p>
            <span className="experience-arrow">→</span>
          </div>

          <div className="experience-card-back">
            <h3>A Ritual of Self-Care</h3>
            <p>
              Make every skincare moment
              a relaxing experience of self-care.
            </p>
          </div>
        </div>
      </div>

    </div>
  </div>
</section>



        {/* Products from Supabase */}
        <section className="products-section" id="shop">
          <div className="section-heading">
            <p className="eyebrow">THE REVIA EDIT</p>
            <h2>Our Skincare Collection</h2>
            <p>Discover the REVIA skincare essentials.</p>
          </div>

          {!productsLoaded && products.length === 0 ? (
            <p className="price-note">Loading REVIA products...</p>
          ) : products.length === 0 ? (
            <p className="price-note">
              Products are currently unavailable. Please try again later.
            </p>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <Link
                    href={`/products/${product.id}`}
                    className="product-image-link"
                    aria-label={`View ${product.name}`}
                  >
                    <div className="product-image-wrap">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
                        className="product-image"
                      />
                    </div>
                  </Link>

                  <div className="product-info">
                    <p className="product-category">
                      {product.category} · {product.size}
                    </p>

                    <h3>
                      <Link
                        href={`/products/${product.id}`}
                        className="product-name-link"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="product-description">
                      {product.description}
                    </p>

                    <div className="dual-price">
                      <span>
                        PKR {product.price.toLocaleString("en-PK")}
                      </span>
                    </div>

                    <button
                      className="product-button"
                      type="button"
                      onClick={() => addToCart(product.id)}
                    >
                      ADD TO BAG
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="price-note">
            Prices are displayed in Pakistani Rupees (PKR).
          </p>
        </section>

        {/* Brand Promise */}
       
<section className="philosophy-image-section" id="philosophy">
  <Image
    src="/images/revia-approach.webp"
    alt="The REVIA Approach"
    width={1536}
    height={1024}
    sizes="100vw"
    className="philosophy-banner-image"
    priority
  />
</section>


        {/* Contact */}
       

<section className="newsletter-section">
  <div className="newsletter-content">
    <p className="eyebrow">STAY CONNECTED</p>

    <h2>We Would Love to Hear From You</h2>

    <p className="newsletter-description">
      Do you have a question about a product or your order? Get in touch.
    </p>

    <Link href="/contact" className="newsletter-link">
      CONTACT US
    </Link>
  </div>
</section>


      </main>
    </>
  );
}
