
"use client";

import { useEffect, useState } from "react";

const banners = [
  "/images/revia-banner-1.jpeg",
  "/images/revia-banner-2.jpeg",
  "/images/revia-banner-3.jpeg",
  "/images/revia-banner-4.jpeg",
  "/images/revia-banner-5.jpeg",
];

export default function Home() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div className="announcement">
        ADVANCED SKINCARE FOR HEALTHIER-LOOKING SKIN
      </div>

      <header className="header">
        <img
          src="/images/revia-logo.webp"
          alt="REVIA Skincare"
          className="logo-image"
        />

        <nav className="nav">
          <a href="/">Home</a>
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="header-icons">
          <span>♡</span>
          <span>Bag (0)</span>
        </div>
      </header>

      <main>
        <section className="banner-slider">
          {banners.map((image, index) => (
            <img
              key={image}
              src={image}
              alt={`REVIA banner ${index + 1}`}
              className={`banner-image ${
                current === index ? "active-banner" : ""
              }`}
            />
          ))}

          <button
            className="slider-arrow prev"
            onClick={() =>
              setCurrent((prev) =>
                (prev - 1 + banners.length) % banners.length
              )
            }
            aria-label="Previous banner"
          >
            ❮
          </button>

          <button
            className="slider-arrow next"
            onClick={() =>
              setCurrent((prev) => (prev + 1) % banners.length)
            }
            aria-label="Next banner"
          >
            ❯
          </button>

          <div className="slider-dots">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={current === index ? "dot active" : "dot"}
                aria-label={`Show banner ${index + 1}`}
              />
            ))}
          </div>
        </section>

{/* SHOP BY CATEGORY */}
<section className="category-section" id="shop">
  <div className="section-heading">
    <p>EXPLORE REVIA</p>
    <h2>Shop by Category</h2>
    <span>Discover skincare designed for your daily routine.</span>
  </div>

  <div className="category-grid">
    {[
      ["Cleansers", "01"],
      ["Serums", "02"],
      ["Moisturizers", "03"],
      ["Sun Protection", "04"],
    ].map(([name, number]) => (
      <a href="#best-sellers" className="category-card" key={number}>
        <div className="category-visual">
          <span>{number}</span>
          <div className="category-bottle">{name}</div>
        </div>
        <h3>{name}</h3>
        <p>EXPLORE COLLECTION →</p>
      </a>
    ))}
  </div>
</section>

{/* BEST SELLERS */}
<section className="products-section" id="best-sellers">
  <div className="section-heading">
    <p>THE REVIA EDIT</p>
    <h2>Our Best Sellers</h2>
    <span>Essential skincare for healthy-looking skin.</span>
  </div>

  <div className="product-grid">
    {[
      ["Gentle Facial Cleanser", "Cleanse & Refresh", "$24"],
      ["Advanced Vitamin C Serum", "Brighten & Protect", "$38"],
      ["Hydrating Face Moisturizer", "Deep Hydration", "$32"],
      ["Daily Defense Sunscreen SPF 50", "Protect & Nourish", "$29"],
    ].map(([name, description, price], index) => (
      <article className="product-card" key={name}>
        <div className={`product-visual product-${index + 1}`}>
          <span className="product-label">REVIA</span>
          <div className="product-bottle">
            <small>ADVANCED SKINCARE</small>
            <strong>{name}</strong>
          </div>
        </div>

        <div className="product-info">
          <p>{description}</p>
          <h3>{name}</h3>
          <strong>{price}</strong>
          <button className="add-button" type="button">
            ADD TO BAG
          </button>
        </div>
      </article>
    ))}
  </div>
</section>


        <section id="about" className="welcome">
          <p>WELCOME TO REVIA</p>
          <h2>Skincare Backed by Science.</h2>
          <span>Pure Care. Natural Radiance.</span>
        </section>

        <section id="shop" className="welcome">
          <h2>Explore Our Collection</h2>
        </section>
      </main>
    </>
  );
}
