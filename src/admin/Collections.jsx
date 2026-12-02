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
            featuredSort: Number(product.featuredSort) || 0,
            bestsellerSort: Number(product.bestsellerSort) || 0,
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
            featuredSort: Number(product.featuredSort) || 0,
            bestsellerSort: Number(product.bestsellerSort) || 0,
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
  const dated = (rows || []).filter((product) => product.createdAt);
  const oldest = dated.reduce((min, product) => Math.min(min, Date.parse(product.createdAt)), Number.POSITIVE_INFINITY);
  const arrivals = dated
    .filter((product) => Number.isFinite(oldest) && Date.parse(product.createdAt) > oldest + 60 * 1000)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 4);

  return (
    <>
      <h1>Homepage collections</h1>
      <p>Best sellers and featured products are chosen here. New arrivals follow the date a product was created. Products from the first catalogue load are not treated as new.</p>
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
                  <th>Featured</th>
                  <th>Order</th>
                  <th>Created</th>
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
                      <input type="checkbox" checked={product.featured} aria-label={`Featured ${product.name}`} onChange={(event) => patch(product.id, { featured: event.target.checked })} />
                    </td>
                    <td>
                      <input inputMode="numeric" value={product.featuredSort} aria-label={`Featured order for ${product.name}`} onChange={(event) => patch(product.id, { featuredSort: event.target.value })} />
                    </td>
                    <td>{product.createdAt ? new Date(product.createdAt).toLocaleDateString("en-IN") : "—"}</td>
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
      <p><strong>New arrivals.</strong> {arrivals.length ? arrivals.map((product) => product.name).join(", ") : "None yet. The first catalogue date is not counted as new."}</p>
      <p><strong>Featured.</strong> {featured.length ? featured.map((product) => product.name).join(", ") : "None selected."}</p>
    </>
  );
}
