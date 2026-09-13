"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type GalleryImage = {
  src: string;
  alt: string;
};

const INTERVAL_MS = 4500;

export function TourGalleryCarousel({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;

  const go = (next: number) => {
    setIndex((next + count) % count);
  };

  return (
    <section
      className="tour-gallery-carousel"
      aria-roledescription="carousel"
      aria-label="Tour photos"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="tour-gallery-viewport">
        {images.map((image, i) => (
          <figure
            key={`${image.src}-${i}`}
            className={`tour-gallery-slide${i === index ? " is-active" : ""}`}
            aria-hidden={i !== index}
          >
            <img src={image.src} alt={image.alt} />
          </figure>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            className="tour-gallery-nav prev"
            aria-label="Previous photo"
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="tour-gallery-nav next"
            aria-label="Next photo"
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <div className="tour-gallery-dots" role="tablist" aria-label="Choose photo">
            {images.map((image, i) => (
              <button
                key={`dot-${image.src}-${i}`}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show photo ${i + 1}`}
                className={i === index ? "is-active" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
