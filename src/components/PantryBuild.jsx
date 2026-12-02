import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCart } from "../context/CartContext";
import { formatINR } from "../lib/money";
import { Qty } from "./Qty";

function capFor(product) {
  const stock = Number(product?.stock);
  const cap = Number.isFinite(stock) ? stock : 20;
  return Math.max(0, Math.min(20, cap));
}

export function PantryBuild({ products }) {
  const { add, openDrawer } = useCart();
  const [category, setCategory] = useState("all");
  const [picked, setPicked] = useState({});
  const [note, setNote] = useState("");

  const visible = products.filter((product) => category === "all" || product.category === category);
  const chosen = useMemo(
    () =>
      products
        .filter((product) => picked[product.slug] > 0)
        .map((product) => ({ product, qty: Math.min(picked[product.slug], capFor(product) || 0) })),
    [products, picked],
  );
  const subtotal = chosen.reduce((sum, line) => sum + line.product.samplePrice * line.qty, 0);

  function setLine(product, qty) {
    const cap = capFor(product);
    setNote("");
    setPicked((prev) => {
      const next = { ...prev };
      if (qty <= 0 || cap < 1) delete next[product.slug];
      else next[product.slug] = Math.min(cap, qty);
      return next;
    });
  }

  function addCollection() {
    if (!chosen.length) return;
    chosen.forEach(({ product, qty }) => add(product, qty));
    setPicked({});
    setNote("Added to your cart.");
  }

  return (
    <section className="pantry-build" id="collection" aria-labelledby="collection-title">
      <div className="pantry-find-head">
        <div>
          <p className="eyebrow">Create your pantry collection</p>
          <h2 id="collection-title">Choose a few packs.</h2>
        </div>
        <p>Pick from the live catalogue, set a quantity, then add the group to the cart you already have.</p>
      </div>
      <div className="build-layout">
        <div>
          <div className="build-filters" role="tablist" aria-label="Collection categories">
            <button type="button" className={category === "all" ? "is-on" : undefined} onClick={() => setCategory("all")}>
              All
            </button>
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                className={category === item.slug ? "is-on" : undefined}
                onClick={() => setCategory(item.slug)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <ul className="build-list">
            {visible.map((product) => {
              const qty = picked[product.slug] || 0;
              const cap = capFor(product);
              return (
                <li key={product.slug}>
                  <Link to={`/product/${product.slug}`}>
                    <img src={product.image} alt="" />
                  </Link>
                  <div>
                    <strong>{product.name}</strong>
                    <span>
                      {formatINR(product.samplePrice)} · {product.samplePack}
                    </span>
                  </div>
                  {cap < 1 ? (
                    <em>Out of stock</em>
                  ) : qty > 0 ? (
                    <Qty value={qty} min={0} max={cap} label={product.name} onChange={(value) => setLine(product, value)} />
                  ) : (
                    <button type="button" className="btn btn-line" onClick={() => setLine(product, 1)}>
                      Select
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <aside className="build-tray" aria-live="polite">
          <h3>Your collection</h3>
          {chosen.length === 0 ? (
            <p>Nothing selected yet.</p>
          ) : (
            <ul>
              {chosen.map(({ product, qty }) => (
                <li key={product.slug}>
                  <span>
                    {product.name}
                    <small>
                      {qty} × {product.samplePack}
                    </small>
                  </span>
                  <b>{formatINR(product.samplePrice * qty)}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="build-total">
            <span>Estimated total</span>
            <strong>{formatINR(subtotal)}</strong>
          </p>
          <p className="quiet">Listed pack prices only. Tax and delivery are worked out at checkout, together with anything already in the cart.</p>
          <button type="button" className="btn" onClick={addCollection} disabled={!chosen.length}>
            Add collection to cart
          </button>
          {note ? (
            <p className="form-ok" role="status">
              {note}{" "}
              <button type="button" className="text-button" onClick={openDrawer}>
                View cart
              </button>
            </p>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
