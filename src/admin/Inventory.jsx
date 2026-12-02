import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useCatalogue } from "../context/CatalogueContext";

export function Inventory() {
  const { refresh } = useCatalogue();
  const [rows, setRows] = useState(null);
  const [threshold, setThreshold] = useState(5);
  const [error, setError] = useState("");

  async function load() {
    const [products, settings] = await Promise.all([api("/api/admin/products"), api("/api/admin/settings")]);
    setThreshold(settings.settings.lowStockThreshold);
    setRows(products.products.map((product) => ({ ...product, draft: String(product.stock) })));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function save(product) {
    setError("");
    try {
      await api(`/api/admin/products/${product.id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ stock: Number(product.draft) }),
      });
      await refresh();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Inventory</h1>
      <p>Stock falls only when an order is marked Confirmed, Processing, Shipped or Delivered. Opening a cart does not change it. Low stock means more than zero and at or below {threshold}.</p>
      {error ? <p className="form-error">{error}</p> : null}
      {!rows ? <p>Loading stock…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Product</th><th>Status</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((product) => {
                const low = product.stock > 0 && product.stock <= threshold;
                return (
                  <tr key={product.id}>
                    <td>
                      {product.name}
                      {product.stock === 0 ? <strong> · Out of stock</strong> : null}
                      {low ? <strong> · Low stock</strong> : null}
                    </td>
                    <td>{product.status}</td>
                    <td>
                      <input
                        inputMode="numeric"
                        value={product.draft}
                        onChange={(event) => {
                          const value = event.target.value;
                          setRows((current) => current.map((item) => (item.id === product.id ? { ...item, draft: value } : item)));
                        }}
                      />
                    </td>
                    <td><button className="btn" type="button" onClick={() => save(product)}>Update stock</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
