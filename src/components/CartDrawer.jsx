import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useBusiness } from "../context/SettingsContext";
import { formatINR } from "../lib/money";
import { chargeBreakdown } from "../lib/totals";
import { Qty } from "./Qty";

export function CartDrawer() {
  const { items, subtotal, setQty, remove, drawerOpen, closeDrawer } = useCart();
  const business = useBusiness();
  const charges = chargeBreakdown(subtotal, business);
  const [present, setPresent] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!drawerOpen) {
      setShown(false);
      const timer = window.setTimeout(() => setPresent(false), 620);
      return () => window.clearTimeout(timer);
    }
    setPresent(true);
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  if (!present) return null;

  return (
    <div className={shown ? "cart-drawer is-open" : "cart-drawer"}>
      <button type="button" className="drawer-backdrop" aria-label="Close cart" onClick={closeDrawer} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
        <header className="drawer-head">
          <h2 id="cart-drawer-title">Your cart</h2>
          <button type="button" className="drawer-close" onClick={closeDrawer}>
            Close
          </button>
        </header>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty.</p>
            <Link className="btn" to="/shop" onClick={closeDrawer}>
              Browse the pantry
            </Link>
          </div>
        ) : (
          <ul className="drawer-lines">
            {items.map((item) => (
              <li key={item.id}>
                <Link to={`/product/${item.product.slug}`} onClick={closeDrawer}>
                  <img src={item.product.image} alt="" />
                </Link>
                <div>
                  <h3>
                    <Link to={`/product/${item.product.slug}`} onClick={closeDrawer}>
                      {item.product.name}
                    </Link>
                  </h3>
                  <p>{item.pack} · {formatINR(item.unitPrice)}</p>
                  <div className="drawer-line-tools">
                    <Qty value={item.qty} onChange={(value) => setQty(item.id, value)} label={item.product.name} />
                    <button type="button" className="text-button" onClick={() => remove(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 ? (
          <footer className="drawer-foot">
            <p>
              <span>Subtotal</span>
              <strong>{formatINR(subtotal)}</strong>
            </p>
            <p>
              <span>Tax{charges.taxPercent ? ` (${charges.taxPercent}%)` : ""}</span>
              <strong>{formatINR(charges.tax)}</strong>
            </p>
            <p>
              <span>Delivery</span>
              <strong>{formatINR(charges.delivery)}</strong>
            </p>
            <p className="is-total">
              <span>Total</span>
              <strong>{formatINR(charges.total)}</strong>
            </p>
            <Link className="btn" to="/checkout" onClick={closeDrawer}>
              Checkout
            </Link>
          </footer>
        ) : null}
      </aside>
    </div>
  );
}
