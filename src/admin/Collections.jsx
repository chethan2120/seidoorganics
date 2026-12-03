import { useEffect, useState } from "react";
import { api } from "../lib/api";

export function Collections() {
  const [rows, setRows] = useState(null);
  const [flags, setFlags] = useState({ showBestsellers: true, showNewArrivals: true, showFeatured: true });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/admin/collections")
      .then((data) => {
        setRows(
          data.products.map((product) => ({
            ...product,
            featured: Boolean(product.featured),
            bestseller: Boolean(product.bestseller),
            newArrival: Boolean(product.newArrival),
            featuredSort: Number(product.featuredSort) || 0,
            bestsellerSort: Number(product.bestsellerSort) || 0,
            newArrivalSort: Number(product.newArrivalSort) || 0,
          }))
        );
        setFlags({
          showBestsellers: data.showBestsellers !== false,
          showNewArrivals: data.showNewArrivals !== false,
          showFeatured: data.showFeatured !== false,
        });
      })
      .catch((err) => setError(err.message));
  }, []);

  function patch(id, next) {
    setRows((current) => current.map((item) => (item.id === id ? { ...item, ...next } : item)));
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = await api("/api/admin/collections", {
        method: "PUT",
        body: JSON.stringify({
          ...flags,
          products: rows.map((product) => ({
            id: product.id,
            featured: product.featured,
            bestseller: product.bestseller,
            newArrival: product.newArrival,
            featuredSort: Number(product.featuredSort) || 0,
            bestsellerSort: Number(product.bestsellerSort) || 0,
            newArrivalSort: Number(product.newArrivalSort) || 0,
          })),
        }),
      });
      setNotice("Homepage collections saved.");
      setRows(data.products);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const best = (rows || []).filter((product) => product.bestseller).sort((a, b) => a.bestsellerSort - b.bestsellerSort || a.name.localeCompare(b.name));
  const featured = (rows || []).filter((product) => product.featured).sort((a, b) => a.featuredSort - b.featuredSort || a.name.localeCompare(b.name));
  const arrivals = (rows || []).filter((product) => product.newArrival).sort((a, b) => a.newArrivalSort - b.newArrivalSort || a.name.localeCompare(b.name));

  return (
    <>
      <h1>Homepage collections</h1>
      <p>Choose which products appear as a best seller, a new arrival, or a featured product. A product can be in more than one of these. Order 1 shows first. The homepage shows the first four of each.</p>
      {error ? <p className="form-error">{error}</p> : null}
      {notice ? <p className="form-ok">{notice}</p> : null}
      {!rows ? <p>Loading collections…</p> : (
        <form onSubmit={save}>
          <div className="admin-flags">
            <label><input type="checkbox" checked={flags.showBestsellers} onChange={(event) => setFlags((current) => ({ ...current, showBestsellers: event.target.checked }))} /> Show best sellers</label>
            <label><input type="checkbox" checked={flags.showNewArrivals} onChange={(event) => setFlags((current) => ({ ...current, showNewArrivals: event.target.checked }))} /> Show new arrivals</label>
            <label><input type="checkbox" checked={flags.showFeatured} onChange={(event) => setFlags((current) => ({ ...current, showFeatured: event.target.checked }))} /> Show featured</label>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Best seller</th>
                  <th>Order</th>
                  <th>New arrival</th>
                  <th>Order</th>
                  <th>Featured</th>
                  <th>Order</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}<br /><small>{product.samplePack}</small></td>
                    <td>
                      <input type="checkbox" checked={product.bestseller} aria-label={`Best seller ${product.name}`} onChange={(event) => patch(product.id, { bestseller: event.target.checked })} />
                    </td>
                    <td>
                      <input inputMode="numeric" value={product.bestsellerSort} aria-label={`Best seller order for ${product.name}`} onChange={(event) => patch(product.id, { bestsellerSort: event.target.value })} />
                    </td>
                    <td>
                      <input type="checkbox" checked={product.newArrival} aria-label={`New arrival ${product.name}`} onChange={(event) => patch(product.id, { newArrival: event.target.checked })} />
                    </td>
                    <td>
                      <input inputMode="numeric" value={product.newArrivalSort} aria-label={`New arrival order for ${product.name}`} onChange={(event) => patch(product.id, { newArrivalSort: event.target.value })} />
                    </td>
                    <td>
                      <input type="checkbox" checked={product.featured} aria-label={`Featured ${product.name}`} onChange={(event) => patch(product.id, { featured: event.target.checked })} />
                    </td>
                    <td>
                      <input inputMode="numeric" value={product.featuredSort} aria-label={`Featured order for ${product.name}`} onChange={(event) => patch(product.id, { featuredSort: event.target.value })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn" type="submit" disabled={busy}>{busy ? "Saving" : "Save collections"}</button>
        </form>
      )}
      <h2>Preview</h2>
      <p><strong>Best sellers.</strong> {best.length ? best.map((product) => product.name).join(", ") : "None selected."}</p>
      <p><strong>New arrivals.</strong> {arrivals.length ? arrivals.map((product) => product.name).join(", ") : "None selected."}</p>
      <p><strong>Featured.</strong> {featured.length ? featured.map((product) => product.name).join(", ") : "None selected."}</p>
    </>
  );
}
