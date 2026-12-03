import { useEffect, useState } from "react";
import { testimonials } from "../data/site";

const WAIT = 6500;

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;
  const current = testimonials[index];

  useEffect(() => {
    if (paused || count < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % count);
    }, WAIT);
    return () => window.clearInterval(timer);
  }, [paused, count, index]);

  function go(next) {
    setIndex((next + count) % count);
  }

  if (!current) return null;

  const place = current.place === "Chandigarh" || current.place.includes(",")
    ? current.place
    : `${current.place}, Punjab`;

  return (
    <section
      className="say-band"
      aria-labelledby="words-title"
      aria-roledescription="carousel"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPaused(false);
      }}
    >
      <div className="wrap say-split">
        <div className="say-intro">
          <p className="eyebrow">Testimonials</p>
          <h2 id="words-title">What Our Customers Say</h2>
          <p className="say-lead">Real people. Real experiences.</p>
          <p className="say-note">
            These lines are sample content for the layout. They are not customer reviews, and Seido has not received them.
          </p>
        </div>
        <div className="say-stage">
        <div className="say-row">
          <button className="say-arrow" type="button" onClick={() => go(index - 1)} aria-label="Previous testimonial">
            <span aria-hidden="true">‹</span>
          </button>
          <blockquote className="say-card" key={current.id}>
            <span className="say-mark" aria-hidden="true">“</span>
            <p>{current.quote}</p>
            <footer>
              <strong>{current.name}</strong>
              <span>{place}</span>
              <em>Sample</em>
            </footer>
          </blockquote>
          <button className="say-arrow" type="button" onClick={() => go(index + 1)} aria-label="Next testimonial">
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="quote-dots" role="tablist" aria-label="Testimonial pages">
          {testimonials.map((item, dot) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={dot === index}
              aria-label={`${item.name}, ${item.place}`}
              className={dot === index ? "is-on" : ""}
              onClick={() => setIndex(dot)}
            />
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
