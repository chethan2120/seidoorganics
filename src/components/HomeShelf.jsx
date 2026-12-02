import { Link } from "react-router-dom";
import { ProductCard } from "./ProductCard";

export function HomeShelf({ id, tone, eyebrow, title, note, to, linkLabel, products, empty }) {
  return (
    <section className={`home-shelf ${tone}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="section-head">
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
        </div>
        {products.length === 0 ? (
          <p className="quiet">{empty}</p>
        ) : (
          <div className="home-row">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} home />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
