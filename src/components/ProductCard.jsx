import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR } from "../lib/money";
import { IconHeart } from "./icons";

function cartLimit(product) {
  if (product.trackStock === false) return 20;
  const stock = Number(product.stock);
  return Math.max(0, Math.min(20, Number.isFinite(stock) ? stock : 20));
}

function CartControl({ product, qty, max, label, onAdd, onChange }) {
  const out = max < 1;
  if (qty > 0) {
    return (
      <div className="qty card-qty" role="group" aria-label={`${product.name} in the cart`}>
        <button type="button" onClick={() => onChange(qty - 1)} aria-label={`Decrease ${product.name}`}>
          −
        </button>
        <span aria-live="polite">{qty}</span>
        <button type="button" onClick={() => onChange(qty + 1)} disabled={qty >= max} aria-label={`Increase ${product.name}`}>
          +
        </button>
      </div>
    );
  }
  return (
    <button className="btn" type="button" onClick={onAdd} disabled={out}>
      {out ? "Out of stock" : label}
    </button>
  );
}

export function ProductCard({ product, shelf = false, catalogue = false, showcase = false, home = false, bulk = false }) {
  const { add, items, setQty } = useCart();
  const { has, toggle } = useWishlist();
  const saved = has(product.slug);
  const line = items.find((item) => item.id === product.slug);
  const qty = line?.qty || 0;
  const max = cartLimit(product);
  const out = max < 1;

  const compare = Number(product.comparePrice);
  const showCompare = catalogue && compare > Number(product.samplePrice);
  const cartLabel = catalogue || bulk ? "Add to Cart" : "Add to cart";

  function addOne() {
    if (out) return;
    add(product, 1);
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
            <CartControl product={product} qty={qty} max={max} label="Add to cart" onAdd={addOne} onChange={(next) => setQty(product.slug, next)} />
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
              <CartControl
                product={product}
                qty={qty}
                max={max}
                label={cartLabel}
                onAdd={addOne}
                onChange={(next) => setQty(product.slug, next)}
              />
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
