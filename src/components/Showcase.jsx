import { useEffect, useState } from "react";
import { showcase } from "../data/site";

export function Showcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = showcase.length;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  function go(step) {
    setIndex((current) => (current + step + count) % count);
  }

  const slide = showcase[index];

  return (
    <section
      className="showcase"
      aria-roledescription="carousel"
      aria-label="Honey, grain and spice"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showcase-frame">
        <div className="showcase-visual">
          {showcase.map((item, itemIndex) => (
            <img
              key={item.id}
              src={item.image}
              alt={itemIndex === index ? item.alt : ""}
              className={itemIndex === index ? "is-on" : undefined}
              aria-hidden={itemIndex !== index}
            />
          ))}
          <div className="showcase-controls">
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide">
              Prev
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next slide">
              Next
            </button>
          </div>
        </div>
        <div className="showcase-copy">
          <p className="eyebrow">{slide.kicker}</p>
          <h2>{slide.title}</h2>
          <p>{slide.text}</p>
          <div className="showcase-dots" role="tablist" aria-label="Slides">
            {showcase.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={itemIndex === index}
                aria-label={item.kicker}
                className={itemIndex === index ? "is-on" : undefined}
                onClick={() => setIndex(itemIndex)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
