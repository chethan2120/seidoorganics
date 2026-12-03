import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR } from "../lib/money";
import { IconHeart } from "./icons";

export function ProductCard({ product, shelf = false, catalogue = false, showcase = false, home = false, bulk = false }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [added, setAdded] = useState(false);
  const saved = has(product.slug);

  const out = Number(product.stock) === 0;
  const compare = Number(product.comparePrice);
  const showCompare = catalogue && compare > Number(product.samplePrice);

  function addOne() {
    if (out) return;
    add(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className={shelf ? "product-card product-card-shelf" : "product-card"}>
      <div className="product-media">
        <Link to={`/product/${product.slug}`}>
          {product.image ? <img src={product.image} alt={product.alt} loading="lazy" /> : null}
        </Link>
        {shelf && !showcase ? null : (
          <button
            type="button"
            className={saved ? "wish is-on" : "wish"}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            onClick={() => toggle(product)}
          >
            <IconHeart filled={saved} />
          </button>
        )}
      </div>
      <div className="product-copy">
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        {shelf ? (
          <div className="shelf-buy">
            <p className="shelf-price">
              <strong>{formatINR(product.samplePrice)}</strong>
              <span>{product.samplePack}</span>
            </p>
            <button className={added ? "btn is-added" : "btn"} type="button" onClick={addOne} disabled={out}>
              {out ? "Out of stock" : added ? "Added" : "Add to cart"}
            </button>
            {showcase ? (
              <Link className="text-link" to={`/product/${product.slug}`}>
                View product
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            <p className="price-line">
              <strong>{formatINR(product.samplePrice)}</strong>
              {showCompare ? <s>{formatINR(compare)}</s> : null}
              <span>{product.samplePack}</span>
            </p>
            {catalogue ? <p className={out ? "stock-line is-out" : "stock-line"}>{out ? "Out of stock" : "In stock"}</p> : null}
            {home ? null : <p className="card-summary">{product.summary}</p>}
            <div className="card-actions">
              <button className={added ? "btn is-added" : "btn"} type="button" onClick={addOne} disabled={out}>
                {out ? "Out of stock" : added ? "Added" : catalogue || bulk ? "Add to Cart" : "Add to cart"}
              </button>
              {home && !bulk ? (
                <Link className="btn btn-line" to={`/product/${product.slug}`}>
                  View product
                </Link>
              ) : (
                <Link className="btn btn-line" to={`/bulk?product=${product.slug}`}>
                  {catalogue || bulk ? "Bulk Order" : "Bulk order"}
                </Link>
              )}
            </div>
            {catalogue || home ? null : (
              <Link className="text-link" to={`/product/${product.slug}`}>
                View product
              </Link>
            )}
          </>
        )}
      </div>
    </article>
  );
}
