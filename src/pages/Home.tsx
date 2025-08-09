import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, setQuery } from "../slices/productSlice";
import type { RootState } from "../store";
import ProductCard from "../components/ProductCard";

// Inline hero slider (no separate file)
function InlineHero() {
  type Slide = {
    src: string;
    title?: string;
    subtitle?: string;
    ctaText?: string;
    ctaTo?: string;
    align?: "left" | "center" | "right";
    overlay?: boolean;
  };

  const slides: Slide[] = [
    {
      src: "/images/end-of-season-sale.jpg",
      title: "End of Season Sale",
      subtitle: "Up to 50% off selected styles",
      ctaText: "Explore deals",
      ctaTo: "/catalog",
      align: "left",
      overlay: true
    },
    {
      src: "/images/hero2.jpg",
      title: "Fresh Tech Drops",
      subtitle: "Latest gadgets curated for you",
      ctaText: "Shop electronics",
      ctaTo: "/catalog",
      align: "center",
      overlay: true
    },
    {
      src: "/images/hero3.jpg",
      title: "Outdoor Essentials",
      subtitle: "Gear up for your next adventure",
      ctaText: "Browse outdoors",
      ctaTo: "/catalog",
      align: "right",
      overlay: true
    }
  ];

  const [i, setI] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    timer.current = window.setInterval(() => setI((p) => (p + 1) % slides.length), 4500);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [slides.length]);

  const goto = (n: number) => setI(n % slides.length);
  const prev = () => setI((i + slides.length - 1) % slides.length);
  const next = () => setI((i + 1) % slides.length);

  return (
    <section className="inline-hero card">
      <div className="inline-hero-slides">
        {slides.map((s, idx) => (
          <figure key={idx} className={"inline-hero-slide" + (idx === i ? " active" : "")}>
            <img
              src={s.src}
              alt={s.title || `Slide ${idx + 1}`}
              loading={idx === 0 ? "eager" : "lazy"}
            />
            <figcaption className={"inline-hero-caption " + (s.align ?? "left")}>
              {s.overlay !== false && <div className="inline-hero-scrim" />}
              <div className="inline-hero-caption-inner">
                {s.title && <h1>{s.title}</h1>}
                {s.subtitle && <p className="text-muted">{s.subtitle}</p>}
                {(s.ctaText || s.ctaTo) && (
                  // Use a normal anchor to avoid importing Link just for the CTA
                  <a className="btn primary" href="#/catalog">
                    {s.ctaText || "Shop now"}
                  </a>
                )}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      <button aria-label="Previous" className="inline-hero-nav prev" onClick={prev}>‹</button>
      <button aria-label="Next" className="inline-hero-nav next" onClick={next}>›</button>

      <div className="inline-hero-dots">
        {slides.map((_, idx) => (
          <button
            key={idx}
            aria-label={`Go to slide ${idx + 1}`}
            className={"dot" + (idx === i ? " active" : "")}
            onClick={() => goto(idx)}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const dispatch = useDispatch<any>();
  const { items, status } = useSelector((s: RootState) => s.products);

  useEffect(() => {
    dispatch(setQuery({ page: 1, pageSize: 8, sort: "newest" }));
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div>
      <InlineHero />

      <div className="space" />

      <section className="card p hero">
        <h2>Featured Picks</h2>
        <p className="text-muted">Trending products customers love right now.</p>
      </section>

      {status === "loading" && <p>Loading...</p>}

      <div className="grid">
        {items.map((p) => (
          <div key={p.id} className="col-3 col-md-6">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}