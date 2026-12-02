import { useEffect, useState } from "react";
import { ProductCard } from "./ProductCard";

export function ProductRail({ products, showcase = false }) {
  const [start, setStart] = useState(0);
  const [visible, setVisible] = useState(6);
  const [phone, setPhone] = useState(false);
  const count = products.length;

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1100px)");
    const mid = window.matchMedia("(min-width: 720px)");
    const narrow = window.matchMedia("(max-width: 719px)");
    const sync = () => {
      setPhone(narrow.matches);
      setVisible(wide.matches ? 6 : mid.matches ? 3 : 2);
    };
    sync();
    wide.addEventListener("change", sync);
    mid.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      mid.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  const shown = Array.from({ length: Math.min(visible, count) }, (_, index) => products[(start + index) % count]);

  function shift(step) {
    if (!count) return;
    setStart((current) => (current + step + count) % count);
  }

  if (!count) return null;

  if (phone) {
    return (
      <div className="rail rail-scroll">
        <div className="rail-track">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} shelf showcase={showcase} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rail">
      <button type="button" className="arrow-btn" aria-label="Previous products" onClick={() => shift(-1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <div className="rail-track">
        {shown.map((product) => (
          <ProductCard key={product.slug} product={product} shelf showcase={showcase} />
        ))}
      </div>
      <button type="button" className="arrow-btn" aria-label="Next products" onClick={() => shift(1)}>
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}
