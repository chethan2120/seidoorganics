import { testimonials } from "../data/site";

export function Testimonials() {
  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="wrap">
        <header className="quote-head">
          <p className="eyebrow">Testimonials</p>
          <h2 id="testimonials-title">Words from the table.</h2>
          <p className="quiet">Sample cards for the layout. These are not customer reviews, and no names have been invented.</p>
        </header>
        <div className="quote-board">
          {testimonials.map((item, index) => (
            <article key={item.id} className={index === 1 ? "quote-card is-focus" : "quote-card"}>
              <p className="sample-tag">Sample</p>
              <blockquote>{item.quote}</blockquote>
              <p className="who">{item.name}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
