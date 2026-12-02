import { Link } from "react-router-dom";
import { SAMPLE_NOTICE } from "../data/site";
import { useCart } from "../context/CartContext";
import { useBusiness } from "../context/SettingsContext";
import { formatINR } from "../lib/money";
import { chargeBreakdown } from "../lib/totals";
import { Qty } from "../components/Qty";
import { Seo } from "../components/Seo";

export function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const charges = chargeBreakdown(subtotal, useBusiness());

  return (
    <>
      <Seo title="Cart · Seido Organics" description="Review the sample products in your Seido Organics cart." />
      <section className="plain-page">
        <div className="wrap">
          <p className="eyebrow">Cart</p>
          <h1>Your basket.</h1>
          {items.length === 0 ? (
            <div className="empty">
              <p>The basket is empty.</p>
              <Link className="btn" to="/shop">
                Explore our foods
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <ul className="cart-lines">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link to={`/product/${item.product.slug}`}>
                      <img src={item.product.image} alt="" />
                    </Link>
                    <div>
                      <h2>
                        <Link to={`/product/${item.product.slug}`}>{item.product.name}</Link>
                      </h2>
                      <p>Sample pack · {item.product.samplePack}</p>
                      <p className="price">
                        <span>Sample price</span> {formatINR(item.product.samplePrice)}
                      </p>
                      <Qty value={item.qty} onChange={(qty) => setQty(item.id, qty)} label={item.product.name} />
                      <button type="button" className="text-button" onClick={() => remove(item.id)}>
                        Remove
                      </button>
                    </div>
                    <p className="line-total">{formatINR(item.product.samplePrice * item.qty)}</p>
                  </li>
                ))}
              </ul>
              <aside className="summary">
                <h2>Basket</h2>
                <p>Subtotal {formatINR(subtotal)}</p>
                <p>Tax{charges.taxPercent ? ` (${charges.taxPercent}%)` : ""} {formatINR(charges.tax)}</p>
                <p>Delivery {formatINR(charges.delivery)}</p>
                <p className="summary-figure">{formatINR(charges.total)}</p>
                <p>Tax and delivery are the amounts set for this shop. Payment is not connected on this page.</p>
                <p>Pack quantity can be changed here. A custom weight is not priced on this page. Ask for one from Bulk order, then send the basket from checkout. The cart stays until you leave it.</p>
                <p className="sample-banner">{SAMPLE_NOTICE}</p>
                <Link className="btn" to="/checkout">
                  Continue to checkout
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
