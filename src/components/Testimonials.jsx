import { useEffect, useState } from "react";
import { testimonials } from "../data/site";

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const item = testimonials[index];

  useEffect(() => {
    if (paused) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % testimonials.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="wrap">
        <header className="quote-head">
          <p className="eyebrow">Testimonials</p>
          <h2 id="testimonials-title">Words from the table.</h2>
        </header>
        <div
          className="quote-stage"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <article className="quote-card is-focus" key={item.id}>
            <blockquote>{item.quote}</blockquote>
            <p className="who">
              {item.name}
              <span>{item.place}</span>
            </p>
          </article>
          <div className="quote-dots" role="tablist" aria-label="Testimonials">
            {testimonials.map((entry, dot) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={dot === index}
                aria-label={`${entry.name}, ${entry.place}`}
                className={dot === index ? "is-on" : undefined}
                onClick={() => setIndex(dot)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
