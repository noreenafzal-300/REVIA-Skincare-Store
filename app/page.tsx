
"use client";

import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { useEffect, useState } from "react";

const banners = [
  "/images/revia-banner-1.jpeg",
  "/images/revia-banner-2.jpeg",
  "/images/revia-banner-3.jpeg",
  "/images/revia-banner-4.jpeg",
  "/images/revia-banner-5.jpeg",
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
        <section className="category-section">
          <div className="section-heading">
            <p className="eyebrow">EXPLORE REVIA</p>
            <h2>Shop by Category</h2>
            <p>Discover the essentials for your skincare routine.</p>
          </div>

          <div className="category-grid">
            {["Cleansers", "Serums", "Moisturizers", "Eye Care"].map(
              (category, index) => (
                <a href="#shop" className="category-card" key={category}>
                  <span className="category-number">0{index + 1}</span>
                  <span className="category-name">{category}</span>
                  <span className="category-link">
                    EXPLORE COLLECTION ↗
                  </span>
                </a>
              )
            )}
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
          <p className="eyebrow">THE REVIA APPROACH</p>
          <h2>Thoughtful Skincare. Refined Essentials.</h2>
          <p>Discover a considered approach to everyday skincare.</p>
        </section>

        {/* Contact */}
        <section className="newsletter" id="contact">
          <p className="eyebrow">STAY CONNECTED</p>
          <h2>Join the REVIA Community</h2>
          <p>Stay connected for product news and updates.</p>
          <a href="mailto:hello@revia.com" className="newsletter-link">
            CONTACT REVIA
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <Image
          src="/images/revia-logo.webp"
          alt="REVIA Skincare"
          width={120}
          height={90}
          className="footer-logo"
        />

        <p>Pure Care. Natural Radiance.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <small>© 2026 REVIA Skincare. All rights reserved.</small>
      </footer>
    </>
  );
}
