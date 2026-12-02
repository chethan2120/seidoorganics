import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR } from "../lib/money";
import { IconHeart } from "./icons";

export function ProductCard({ product, shelf = false }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [added, setAdded] = useState(false);
  const saved = has(product.slug);

  const out = Number(product.stock) === 0;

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
        {shelf ? null : (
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
            <strong>{formatINR(product.samplePrice)}</strong>
            <button className="btn" type="button" onClick={addOne} disabled={out}>
              {out ? "Out of stock" : added ? "Added" : "Add to cart"}
            </button>
          </div>
        ) : (
          <>
            <p className="price-line">
              <strong>{formatINR(product.samplePrice)}</strong>
              <span>{product.samplePack}</span>
            </p>
            <p className="card-summary">{product.summary}</p>
            <div className="card-actions">
              <button className="btn" type="button" onClick={addOne} disabled={out}>
                {out ? "Out of stock" : added ? "Added" : "Add to cart"}
              </button>
              <Link className="text-link" to={`/product/${product.slug}`}>
                View product
              </Link>
              <Link className="text-link" to={`/bulk?product=${product.slug}`}>
                Bulk order
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
