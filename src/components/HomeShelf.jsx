import { Link } from "react-router-dom";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function HomeShelf({ id, tone, eyebrow, title, note, to, linkLabel, products, empty, bulk = false }) {
  return (
    <section className={`home-shelf ${tone}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id={`${id}-title`}>{title}</h2>
            {note ? <p className="quiet">{note}</p> : null}
          </div>
          {to ? (
            <Link className="text-link" to={to}>
              {linkLabel}
            </Link>
          ) : null}
        </Reveal>
        {products.length === 0 ? (
          <p className="quiet">{empty}</p>
        ) : (
          <div className="home-row">
            {products.map((product, index) => (
              <Reveal key={product.slug} delay={Math.min(index, 3) * 100}>
                <ProductCard product={product} home bulk={bulk} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
