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

  return (
    <section className="testimonials" aria-labelledby="words-title" aria-roledescription="carousel">
      <div className="wrap quote-stage">
        <p className="eyebrow">Testimonials</p>
        <h2 id="words-title">Sample lines for the table.</h2>
        <p className="quiet quote-note">
          These lines are sample content for the layout. They are not customer reviews, and Seido has not received them.
        </p>
        <div
          className="quote-frame"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setPaused(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setPaused(false);
          }}
        >
          <blockquote key={current.id}>
            <p>{current.quote}</p>
            <footer>
              <strong>{current.name}</strong>
              <span>{current.place}</span>
              <em>Sample</em>
            </footer>
          </blockquote>
          <div className="quote-nav">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous testimonial">
              Previous
            </button>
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
            <button type="button" onClick={() => go(index + 1)} aria-label="Next testimonial">
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
