import { Link } from "react-router-dom";
import { formatINR } from "../lib/money";

export function ProductFacts({ products }) {
  const shown = products.slice(0, 6);
  if (!shown.length) return null;

  return (
    <section className="product-facts" id="product-facts" aria-labelledby="facts-title">
      <div className="pantry-find-head">
        <div>
          <p className="eyebrow">Product information</p>
          <h2 id="facts-title">What the listing actually says.</h2>
        </div>
        <p>Name, pack and the short description on file. Ingredient, storage and usage lines appear only when the desk has entered them.</p>
      </div>
      <ul className="fact-list">
        {shown.map((product) => (
          <li key={product.slug}>
            <Link to={`/product/${product.slug}`}>
              <img src={product.image} alt={product.alt || ""} />
            </Link>
            <div>
              <h3>
                <Link to={`/product/${product.slug}`}>{product.name}</Link>
              </h3>
              <p className="fact-meta">
                <span>{product.samplePack}</span>
                <span>{formatINR(product.samplePrice)}</span>
              </p>
              {product.summary ? <p>{product.summary}</p> : null}
              {product.detail ? <p>{product.detail}</p> : null}
              {product.ingredients ? (
                <p>
                  <strong>Ingredients. </strong>
                  {product.ingredients}
                </p>
              ) : null}
              {product.storage ? (
                <p>
                  <strong>Storage. </strong>
                  {product.storage}
                </p>
              ) : null}
              {product.usage ? (
                <p>
                  <strong>Use. </strong>
                  {product.usage}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
