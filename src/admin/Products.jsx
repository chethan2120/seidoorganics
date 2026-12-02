import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { statusLabel } from "./labels";

const empty = {
  name: "",
  category: "wheat",
  summary: "",
  detail: "",
  price: "",
  comparePrice: "",
  stock: "0",
  sku: "",
  pack: "",
  status: "active",
  ingredients: "",
  storage: "",
  usage: "",
  featured: false,
  bestseller: false,
};

export function Products() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/products").then((data) => setProducts(data.products)).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="section-head">
        <h1>Products</h1>
        <Link className="btn" to="/admin/products/new">Add product</Link>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      {!products ? <p>Loading products…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.image ? <img src={product.image} alt="" /> : "—"}</td>
                  <td>{product.name}<br /><small>{product.samplePack}</small></td>
                  <td>{formatINR(product.samplePrice)}</td>
                  <td>{product.stock}</td>
                  <td>{statusLabel[product.status]}</td>
                  <td><Link to={`/admin/products/${product.id}`}>Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh } = useCatalogue();
  const [form, setForm] = useState(empty);
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    if (!id) return;
    api("/api/admin/products")
      .then((data) => {
        const found = data.products.find((item) => String(item.id) === id);
        if (!found) {
          setError("That product was not found.");
          return;
        }
        setProduct(found);
        setForm({
          name: found.name,
          category: found.category,
          summary: found.summary,
          detail: found.detail,
          price: String(found.samplePrice),
          comparePrice: found.comparePrice ?? "",
          stock: String(found.stock),
          sku: found.sku,
          pack: found.samplePack,
          status: found.status,
          ingredients: found.ingredients,
          storage: found.storage,
          usage: found.usage,
          featured: Boolean(found.featured),
          bestseller: Boolean(found.bestseller),
        });
      })
      .catch((err) => setError(err.message));
  }, [id]);

  function update(event) {
    const { name, type, checked, value } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  function payload() {
    return {
      ...form,
      price: Number(form.price),
      comparePrice: form.comparePrice === "" ? "" : Number(form.comparePrice),
      stock: Number(form.stock),
    };
  }

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (!id) {
        const data = await api("/api/admin/products", { method: "POST", body: JSON.stringify(payload()) });
        await refresh();
        navigate(`/admin/products/${data.product.id}`, { replace: true });
        return;
      }
      const data = await api(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify(payload()) });
      setProduct(data.product);
      await refresh();
      setNotice("Saved. The shop will show this on the next page load.");
    } catch (err) {
      setError(err.fields ? Object.values(err.fields).join(" ") : err.message);
    } finally {
      setBusy(false);
    }
  }

  function stageFile(file, mode, imageId) {
    if (!file || !id) return;
    const types = ["image/jpeg", "image/png", "image/webp"];
    if (!types.includes(file.type)) {
      setError("Use a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("That image is larger than 2 MB.");
      return;
    }
    setError("");
    if (pending?.preview) URL.revokeObjectURL(pending.preview);
    setPending({ file, mode, imageId, preview: URL.createObjectURL(file), name: file.name });
  }

  async function saveImage() {
    if (!pending || !id || busy) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("image", pending.file);
    try {
      const data = pending.mode === "replace"
        ? await api(`/api/admin/images/${pending.imageId}/replace`, { method: "POST", body })
        : await api(`/api/admin/products/${id}/images`, {
          method: "POST",
          body: (() => {
            body.set("main", product?.images?.length ? "0" : "1");
            return body;
          })(),
        });
      setProduct(data.product);
      URL.revokeObjectURL(pending.preview);
      setPending(null);
      await refresh();
      setNotice(pending.mode === "replace" ? "Image replaced." : "Image added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function makeMain(imageId) {
    const data = await api(`/api/admin/images/${imageId}/main`, { method: "POST" });
    setProduct(data.product);
    await refresh();
  }

  async function removeImage(imageId) {
    const data = await api(`/api/admin/images/${imageId}`, { method: "DELETE" });
    setProduct(data.product);
    await refresh();
  }

  async function removeProduct() {
    if (!window.confirm("Remove this product from the shop? Past orders keep the name and price from the day they were placed.")) return;
    await api(`/api/admin/products/${id}`, { method: "DELETE" });
    await refresh();
    navigate("/admin/products");
  }

  return (
    <>
      <h1>{id ? "Edit product" : "Add product"}</h1>
      <form className="stack-form admin-form" onSubmit={onSubmit}>
        <label>Name<input name="name" value={form.name} onChange={update} required /></label>
        <label>
          Category
          <select name="category" value={form.category} onChange={update}>
            {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label>Short description<textarea name="summary" rows="2" value={form.summary} onChange={update} /></label>
        <label>Description<textarea name="detail" rows="4" value={form.detail} onChange={update} /></label>
        <label>Price in rupees<input name="price" inputMode="numeric" value={form.price} onChange={update} required /></label>
        <label>Compare-at price, if any<input name="comparePrice" inputMode="numeric" value={form.comparePrice} onChange={update} /></label>
        <label>Stock<input name="stock" inputMode="numeric" value={form.stock} onChange={update} required /></label>
        <label>SKU<input name="sku" value={form.sku} onChange={update} /></label>
        <label>Pack size<input name="pack" value={form.pack} onChange={update} required /></label>
        <label>
          Status
          <select name="status" value={form.status} onChange={update}>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label className="admin-check">
          <input type="checkbox" name="featured" checked={form.featured} onChange={update} />
          Featured on the homepage
        </label>
        <label className="admin-check">
          <input type="checkbox" name="bestseller" checked={form.bestseller} onChange={update} />
          Best seller on the homepage
        </label>
        <label>Ingredients or composition<textarea name="ingredients" rows="3" value={form.ingredients} onChange={update} /></label>
        <label>Storage<textarea name="storage" rows="2" value={form.storage} onChange={update} /></label>
        <label>Usage<textarea name="usage" rows="2" value={form.usage} onChange={update} /></label>
        <button className="btn" type="submit" disabled={busy}>{id ? "Save changes" : "Create product"}</button>
      </form>
      {id && product ? (
        <section>
          <h2>Images</h2>
          <div className="admin-images">
            {(product.images || []).map((image) => (
              <figure key={image.id}>
                <img src={image.path} alt={image.alt} />
                <figcaption>
                  {image.isMain ? "Main image" : <button type="button" onClick={() => makeMain(image.id)}>Make main</button>}
                  <label>
                    Replace
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { stageFile(event.target.files?.[0], "replace", image.id); event.target.value = ""; }} />
                  </label>
                  <button type="button" onClick={() => { if (window.confirm("Remove this image?")) removeImage(image.id); }}>Remove</button>
                </figcaption>
              </figure>
            ))}
          </div>
          <label className="admin-upload">
            Add an image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { stageFile(event.target.files?.[0], "add"); event.target.value = ""; }} />
          </label>
          {pending ? (
            <figure className="admin-preview">
              <img src={pending.preview} alt="" />
              <figcaption>
                {pending.name} · {pending.mode === "replace" ? "Replaces the chosen image" : "New gallery image"}
                <button className="btn" type="button" onClick={saveImage} disabled={busy}>{busy ? "Saving" : "Save image"}</button>
                <button type="button" onClick={() => { URL.revokeObjectURL(pending.preview); setPending(null); }}>Cancel</button>
              </figcaption>
            </figure>
          ) : null}
          <p className="quiet">JPEG, PNG or WebP, up to 2 MB. Six images at most. The preview is shown before the file is saved.</p>
          <button className="text-button" type="button" onClick={removeProduct}>Delete product</button>
        </section>
      ) : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {notice ? <p className="form-ok" role="status">{notice}</p> : null}
    </>
  );
}
