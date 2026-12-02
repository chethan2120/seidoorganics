import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useCatalogue } from "../context/CatalogueContext";

export function Inventory() {
  const { refresh } = useCatalogue();
  const [rows, setRows] = useState(null);
  const [history, setHistory] = useState([]);
  const [threshold, setThreshold] = useState(5);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const [products, settings, log] = await Promise.all([
      api("/api/admin/products"),
      api("/api/admin/settings"),
      api("/api/admin/stock-history"),
    ]);
    setThreshold(settings.settings.lowStockThreshold);
    setRows(products.products.map((product) => ({ ...product, draft: String(product.stock), note: "" })));
    setHistory(log.history || []);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function save(product) {
    setError("");
    setNotice("");
    const qty = Number(product.draft);
    if (!Number.isInteger(qty) || qty < 0) {
      setError("Enter a whole quantity of 0 or more. Stock cannot go below zero.");
      return;
    }
    try {
      await api(`/api/admin/products/${product.id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ stock: qty, note: product.note || "Stock adjustment" }),
      });
      await refresh();
      await load();
      setNotice(`${product.name} is now ${qty}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Inventory</h1>
      <p>Stock falls only when an order is marked Confirmed, Processing, Shipped or Delivered. Opening a cart does not change it. Low stock means more than zero and at or below {threshold}.</p>
      {error ? <p className="form-error">{error}</p> : null}
      {notice ? <p className="form-ok">{notice}</p> : null}
      {rows ? (
        <p className="admin-alert">
          {rows.filter((product) => product.stock === 0).length
            ? `${rows.filter((product) => product.stock === 0).length} out of stock. `
            : "None out of stock. "}
          {rows.filter((product) => product.stock > 0 && product.stock <= threshold).length
            ? `${rows.filter((product) => product.stock > 0 && product.stock <= threshold).length} at or below the low-stock line of ${threshold}.`
            : `None at or below the low-stock line of ${threshold}.`}
        </p>
      ) : null}
      {!rows ? <p>Loading stock…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Product</th><th>Status</th><th>Stock</th><th>Note</th><th></th></tr>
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
                        min="0"
                        value={product.draft}
                        onChange={(event) => {
                          const value = event.target.value;
                          setRows((current) => current.map((item) => (item.id === product.id ? { ...item, draft: value } : item)));
                        }}
                      />
                    </td>
                    <td>
                      <input
                        value={product.note}
                        placeholder="Reason"
                        onChange={(event) => {
                          const value = event.target.value;
                          setRows((current) => current.map((item) => (item.id === product.id ? { ...item, note: value } : item)));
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
      <h2>Stock history</h2>
      {history.length === 0 ? <p>No stock changes have been recorded yet.</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>When</th><th>Product</th><th>From</th><th>To</th><th>Note</th><th>By</th></tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry.id}>
                  <td>{new Date(entry.createdAt).toLocaleString("en-IN")}</td>
                  <td>{entry.name}</td>
                  <td>{entry.previous}</td>
                  <td>{entry.next}</td>
                  <td>{entry.note}</td>
                  <td>{entry.actor || "Desk"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
