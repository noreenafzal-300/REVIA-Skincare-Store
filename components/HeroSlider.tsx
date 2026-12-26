"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Eye,
  Leaf,
  Pause,
  Play,
  Sparkles,
  Waves,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/products";

type Slide = {
  image: string;
  layout: "left" | "center";
  eyebrow?: string;
  title: [string, string];
  text: string;
  points?: { icon: LucideIcon; label: string }[];
  button: string;
};

const SLIDES: Slide[] = [
  {
    image: "/images/revia-hero-1.webp",
    layout: "left",
    eyebrow: "Premium skincare",
    title: ["Elevate Your", "Skincare Ritual"],
    text: "Discover science-led skincare for healthy-looking, radiant skin.",
    button: "Explore collection",
  },
  {
    image: "/images/revia-hero-3.webp",
    layout: "left",
    title: ["Your Ritual.", "Your Radiance."],
    text: "A complete skincare collection.",
    points: [
      { icon: Leaf, label: "Cleanse & Purify" },
      { icon: Droplets, label: "Hydrate & Nourish" },
      { icon: Sparkles, label: "Protect & Glow" },
    ],
    button: "Discover the collection",
  },
  {
    image: "/images/revia-hero-4.webp",
    layout: "center",
    title: ["Revitalize", "Your Eyes"],
    text: "With Advanced Eye Cream.",
    points: [
      { icon: Eye, label: "Brightens" },
      { icon: Waves, label: "Smooths" },
      { icon: Sparkles, label: "Firms" },
    ],
    button: "Shop eye cream",
  },
];

export default function HeroSlider({ products }: { products: Product[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const prefersLessMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (paused || prefersLessMotion) return;

    const timer = window.setTimeout(() => {
      setCurrent((current + 1) % SLIDES.length);
    }, 6500);

    return () => window.clearTimeout(timer);
  }, [paused, current]);

  const eyeCream = products.find((product) => /eye cream/i.test(product.name));

  return (
    <section
      className="hero"
      id="home"
      aria-roledescription="carousel"
      aria-label="REVIA campaigns"
    >
      {SLIDES.map((slide, index) => {
        const isActive = index === current;
        const href =
          slide.layout === "center" && eyeCream
            ? `/products/${eyeCream.id}`
            : "/#shop";

        return (
          <div
            key={slide.image}
            className={`hero-slide hero-${slide.layout} hero-slide-${index + 1}`}
            data-active={isActive}
            inert={!isActive}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              preload={index === 0}
              sizes="(max-width: 900px) 180vw, 100vw"
              className="hero-image"
            />

            <div className="hero-copy">
              {slide.eyebrow && <p className="eyebrow">{slide.eyebrow}</p>}

              <h2>
                {slide.title[0]}
                <br />
                {slide.title[1]}
              </h2>

              <p className="hero-text">{slide.text}</p>

              {slide.points && (
                <ul className="hero-points">
                  {slide.points.map(({ icon: Icon, label }) => (
                    <li key={label}>
                      <Icon size={26} strokeWidth={1.2} aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
              )}

              <Link href={href} className="button hero-button">
                {slide.button}
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        );
      })}

      <div className="hero-controls">
        <button
          type="button"
          onClick={() =>
            setCurrent((current - 1 + SLIDES.length) % SLIDES.length)
          }
          aria-label="Previous banner"
        >
          <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>

        {SLIDES.map((slide, index) => (
          <button
            key={slide.image}
            type="button"
            className="slider-dot"
            aria-label={`Show banner ${index + 1}`}
            aria-current={index === current}
            onClick={() => setCurrent(index)}
          />
        ))}

        <button
          type="button"
          onClick={() => setCurrent((current + 1) % SLIDES.length)}
          aria-label="Next banner"
        >
          <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="slider-pause"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play banners" : "Pause banners"}
        >
          {paused ? (
            <Play size={16} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
