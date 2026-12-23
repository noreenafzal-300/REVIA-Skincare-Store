
"use client";

import { supabase } from "@/lib/supabase";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";


const banners = [
  "/images/revia-banner-1.webp",
  "/images/revia-banner-2.webp",
  "/images/revia-banner-3.webp",
  "/images/revia-banner-4.webp",
  "/images/revia-banner-5.webp",
];


type CartItem = {
  id: number;
  quantity: number;
};

type Product = {
  id: number;
  name: string;
  category: string;
  size: string;
  image: string;
  description: string;
  price: number;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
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

        const productSizes: Record<string, string> = {
          "Gentle Purifying Facial Cleanser": "200 ml",
          "Hyaluronic Acid Serum": "30 ml",
          "Advanced Hydrating Moisturizer": "50 ml",
          "Advanced Eye Cream": "15 ml",
        };

        const formattedProducts: Product[] = (data || []).map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          size: productSizes[item.name] || "",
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
    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  // 3. Restore Saved Cart After Products Load
  useEffect(() => {
    if (!productsLoaded) return;

    try {
      const savedCart = localStorage.getItem("revia-cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (
          Array.isArray(parsedCart) &&
          parsedCart.every(
            (item) =>
              Number.isInteger(item.id) &&
              products.some((product) => product.id === item.id) &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0
          )
        ) {
          setCart(parsedCart);
        }
      }
    } catch {
      localStorage.removeItem("revia-cart");
    }

    setCartLoaded(true);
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

  // 5. Add Product to Cart
  const addToCart = (productId: number) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.id === productId);

      if (existing) {
        return previous.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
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
            ? { ...item, quantity: item.quantity + change }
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
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <div className="header-actions">
          <span>♡</span>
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
            className="cart-drawer"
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

                  <p className="cart-price-note">
                    Product prices will be confirmed before checkout.
                  </p>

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
<section className="experience-section">

  <div className="section-heading">
    <p className="eyebrow">DISCOVER THE REVIA DIFFERENCE</p>

    <h2>The REVIA Experience</h2>

    <p>
      Discover the essentials of thoughtful skincare
      and make every day a little more special.
    </p>
  </div>

  <div className="experience-grid">

    {/* Card 01 */}
    <div className="experience-card">
      <div className="experience-card-inner">

        <div className="experience-card-front">
          <span className="experience-number">01 / REVIA</span>
          <h3>Thoughtful Skincare</h3>
          <p>Care begins with intention.</p>
          <span className="flip-hint">FLIP TO DISCOVER ↗</span>
        </div>

        <div className="experience-card-back">
          <span className="experience-number">01 / OUR PHILOSOPHY</span>
          <h3>Skincare with Purpose</h3>
          <p>
            Discover carefully selected skincare
            essentials for a simple and considered
            everyday routine.
          </p>
          <span className="flip-hint">REVIA SKINCARE</span>
        </div>

      </div>
    </div>

    {/* Card 02 */}
    <div className="experience-card">
      <div className="experience-card-inner">

        <div className="experience-card-front">
          <span className="experience-number">02 / REVIA</span>
          <h3>Everyday Hydration</h3>
          <p>Give your skin the care it deserves.</p>
          <span className="flip-hint">FLIP TO DISCOVER ↗</span>
        </div>

        <div className="experience-card-back">
          <span className="experience-number">02 / DAILY CARE</span>
          <h3>Hydration Matters</h3>
          <p>
            Make hydration an essential part
            of your everyday skincare ritual.
          </p>
          <span className="flip-hint">REVIA SKINCARE</span>
        </div>

      </div>
    </div>

    {/* Card 03 */}
    <div className="experience-card">
      <div className="experience-card-inner">

        <div className="experience-card-front">
          <span className="experience-number">03 / REVIA</span>
          <h3>Thoughtful Essentials</h3>
          <p>Simple choices. Meaningful care.</p>
          <span className="flip-hint">FLIP TO DISCOVER ↗</span>
        </div>

        <div className="experience-card-back">
          <span className="experience-number">03 / OUR ESSENTIALS</span>
          <h3>Made for Your Routine</h3>
          <p>
            Explore skincare essentials selected
            to complement your daily routine.
          </p>
          <span className="flip-hint">REVIA SKINCARE</span>
        </div>

      </div>
    </div>

    {/* Card 04 */}
    <div className="experience-card">
      <div className="experience-card-inner">

        <div className="experience-card-front">
          <span className="experience-number">04 / REVIA</span>
          <h3>A Ritual of Self-Care</h3>
          <p>Your moment. Your ritual.</p>
          <span className="flip-hint">FLIP TO DISCOVER ↗</span>
        </div>

        <div className="experience-card-back">
          <span className="experience-number">04 / SELF-CARE</span>
          <h3>Make Time for Yourself</h3>
          <p>
            Turn your everyday skincare routine
            into a special moment of self-care.
          </p>
          <span className="flip-hint">REVIA SKINCARE</span>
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

          {!productsLoaded ? (
            <p className="price-note">Loading REVIA products...</p>
          ) : products.length === 0 ? (
            <p className="price-note">
              Products are currently unavailable. Please try again later.
            </p>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <a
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
                  </a>

                  <div className="product-info">
                    <p className="product-category">
                      {product.category} · {product.size}
                    </p>

                    <h3>
                      <a
                        href={`/products/${product.id}`}
                        className="product-name-link"
                      >
                        {product.name}
                      </a>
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
       
<section className="brand-promise">
  <div className="brand-promise-image">
    <Image
      src="/images/revia-approach.webp"
      alt="REVIA premium skincare collection"
      width={1536}
      height={1024}
      priority={false}
      className="brand-promise-photo"
    />
  </div>

  <div className="brand-promise-content">
    <p className="eyebrow">OUR PHILOSOPHY</p>

    <h2>The REVIA Approach</h2>

    <h3>Thoughtful Skincare. Refined Essentials.</h3>

    <p className="brand-promise-intro">
      We believe skincare should be simple, considered,
      and part of a routine that makes you feel good every day.
    </p>

    <div className="brand-values">
      <div className="brand-value">
        <span>01</span>
        <h4>Science-Inspired Care</h4>
        <p>A considered approach to everyday skincare.</p>
      </div>

      <div className="brand-value">
        <span>02</span>
        <h4>Thoughtful Ingredients</h4>
        <p>Skincare essentials selected with care.</p>
      </div>

      <div className="brand-value">
        <span>03</span>
        <h4>Everyday Radiance</h4>
        <p>Simple rituals for naturally cared-for skin.</p>
      </div>
    </div>
  </div>
</section>


        {/* Contact */}
       

<section className="newsletter-section">
  <div className="newsletter-content">
    <p className="eyebrow">STAY CONNECTED</p>

    <h2>Join the REVIA Community</h2>

    <p className="newsletter-description">
      Discover skincare insights, new arrivals and exclusive updates.
    </p>

    <form
      className="newsletter-form"
      action="/api/newsletter"
      method="POST"
    >
      <input
        type="email"
        name="email"
        placeholder="Enter your email address"
        aria-label="Email address"
        required
      />

      <button type="submit">
        SUBSCRIBE
      </button>
    </form>

    <p className="newsletter-note">
      Be the first to discover what's new at REVIA.
    </p>
  </div>
</section>


      </main>

      {/* Footer */}
    
<footer className="revia-footer">
  <div className="footer-main">

    <div className="footer-brand">
      <h2>REVIA</h2>
      <p>Pure Care. Natural Radiance.</p>
    </div>

    <nav className="footer-links" aria-label="Footer navigation">
      <a href="/">Home</a>
      <a href="/#shop">Shop</a>
      <a href="/#about">About</a>
      <a href="/#contact">Contact</a>
    </nav>

    <div className="footer-social">
      <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7"/>
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7"/>
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
        </svg>
      </a>

      <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5c-.8-.1-1.8-.2-3-.2-3 0-5 1.8-5 5.2V9H7v4h3v8z" fill="currentColor"/>
        </svg>
      </a>

      <a href="https://www.pinterest.com/" target="_blank" rel="noopener noreferrer" aria-label="Pinterest">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.6 19.3c0-.8 0-1.8.2-2.7l1.3-5.5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.5-.3 1 .5 1.8 1.5 1.8 1.8 0 3.1-2.3 3.1-5.1 0-2.1-1.4-3.7-4-3.7-2.9 0-4.7 2.2-4.7 4.6 0 .8.2 1.4.6 1.9.2.2.2.3.1.6l-.2.8c-.1.3-.3.4-.6.3-1.3-.5-1.9-1.9-1.9-3.5 0-2.6 2.2-5.8 6.7-5.8 3.6 0 6 2.6 6 5.4 0 3.7-2 6.5-5 6.5-1 0-2-.6-2.4-1.2l-.7 2.8c-.2 1-.8 1.9-1.2 2.7A10 10 0 1 0 12 2" fill="currentColor"/>
        </svg>
      </a>

      <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.8 15.5v-7l6 3.5z" fill="currentColor"/>
        </svg>
      </a>
    </div>
  </div>

  <div className="footer-bottom">
    <p>© 2026 REVIA Skincare. All rights reserved.</p>
  </div>
</footer>

    </>
  );
}
