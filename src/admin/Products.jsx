import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { statusLabel } from "./labels";

const PAGE_SIZE = 8;

const empty = {
  name: "",
  slug: "",
  category: "wheat",
  summary: "",
  detail: "",
  price: "",
  comparePrice: "",
  stock: "0",
  sku: "",
  pack: "",
  status: "draft",
  ingredients: "",
  storage: "",
  usage: "",
  nutrition: "",
  origin: "",
  certifications: "",
  quality: "",
  seoTitle: "",
  seoDescription: "",
  highlights: "",
  lowStock: "",
  trackStock: true,
  featured: false,
  bestseller: false,
  newArrival: false,
  relatedSlugs: [],
  bundleSlugs: [],
  packs: [],
  extraVariants: [],
};

const PACKS = ["250 g", "500 g", "1 kg", "2 kg"];

function packKey(label) {
  return String(label || "").toLowerCase().replace(/\s+/g, "");
}

const PACK_ALIAS = {
  "250g": "250 g",
  "250gm": "250 g",
  "500g": "500 g",
  "500gm": "500 g",
  "1kg": "1 kg",
  "1000g": "1 kg",
  "2kg": "2 kg",
  "2000g": "2 kg",
};

function canonicalPack(label) {
  const key = packKey(label);
  return PACK_ALIAS[key] || (PACKS.includes(label) ? label : "");
}

function standardPacks(found) {
  const variants = found?.variants || [];
  return PACKS.map((label) => {
    const match = variants.find((item) => canonicalPack(item.label) === label);
    const listed = found && canonicalPack(found.samplePack || found.pack) === label;
    if (match) {
      return {
        id: match.id,
        label,
        enabled: match.enabled !== false,
        sku: match.sku || "",
        price: String(match.price ?? ""),
        comparePrice: match.comparePrice ?? "",
        stock: String(match.stock ?? "0"),
      };
    }
    if (listed && variants.length === 0) {
      return {
        label,
        enabled: true,
        sku: found.sku || "",
        price: String(found.samplePrice ?? ""),
        comparePrice: found.comparePrice ?? "",
        stock: String(found.stock ?? "0"),
      };
    }
    return { label, enabled: false, sku: "", price: "", comparePrice: "", stock: "0" };
  });
}

function RelatedPicker({ products, selected, onChange }) {
  const root = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const chosen = products.filter((item) => selected.includes(item.slug));
  const matches = products.filter((item) => !selected.includes(item.slug) && item.name.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    function onPointer(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  return (
    <div className="pick" ref={root}>
      <div className="pick-chips">
        {chosen.map((item) => (
          <button key={item.slug} type="button" onClick={() => onChange(selected.filter((slug) => slug !== item.slug))}>
            {item.name}<span aria-hidden="true">×</span>
          </button>
        ))}
      </div>
      <input
        aria-label="Search related products"
        placeholder="Search products"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
      />
      {open ? (
        <div className="pick-menu" role="listbox">
          {matches.length === 0 ? <p>No products match.</p> : matches.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                onChange([...selected, item.slug].slice(0, 8));
                setQuery("");
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Products() {
  const [products, setProducts] = useState(null);
  const [threshold, setThreshold] = useState(0);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [stock, setStock] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    api("/api/admin/products")
      .then((data) => {
        setProducts(data.products);
        setThreshold(Number(data.lowStockThreshold) || 0);
      })
      .catch((err) => setError(err.message));
  }, []);

  const stats = useMemo(() => {
    const list = products || [];
    const lowLimit = (product) => (product.lowStock > 0 ? product.lowStock : threshold);
    return {
      total: list.length,
      published: list.filter((product) => product.status === "active").length,
      draft: list.filter((product) => product.status === "draft").length,
      out: list.filter((product) => product.trackStock !== false && Number(product.stock) === 0).length,
      low: list.filter((product) => {
        const qty = Number(product.stock);
        const limit = lowLimit(product);
        return product.trackStock !== false && qty > 0 && limit > 0 && qty <= limit;
      }).length,
    };
  }, [products, threshold]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let list = products || [];
    if (needle) {
      list = list.filter((product) => `${product.name} ${product.sku} ${product.slug}`.toLowerCase().includes(needle));
    }
    if (category !== "all") list = list.filter((product) => product.category === category);
    if (status !== "all") list = list.filter((product) => product.status === status);
    if (stock === "out") list = list.filter((product) => product.trackStock !== false && Number(product.stock) === 0);
    if (stock === "in") list = list.filter((product) => product.trackStock === false || Number(product.stock) > 0);
    if (stock === "low") {
      list = list.filter((product) => {
        const qty = Number(product.stock);
        const limit = product.lowStock > 0 ? product.lowStock : threshold;
        return product.trackStock !== false && qty > 0 && limit > 0 && qty <= limit;
      });
    }
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.samplePrice - b.samplePrice);
    else if (sort === "price-desc") sorted.sort((a, b) => b.samplePrice - a.samplePrice);
    else if (sort === "stock") sorted.sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name));
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return sorted;
  }, [products, query, category, status, stock, sort, threshold]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const slice = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      <div className="section-head">
        <h1>Products</h1>
        <Link className="btn" to="/admin/products/new">Add product</Link>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      {products ? (
        <div className="admin-stats">
          <p><strong>{stats.total}</strong> Total</p>
          <p><strong>{stats.published}</strong> Published</p>
          <p><strong>{stats.draft}</strong> Draft</p>
          <p><strong>{stats.out}</strong> Out of stock</p>
          <p><strong>{stats.low}</strong> Low stock</p>
        </div>
      ) : null}
      <div className="admin-filters">
        <input aria-label="Search products" placeholder="Search name or SKU" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        <select aria-label="Category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="all">All statuses</option>
          <option value="active">Published</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
        <select aria-label="Stock" value={stock} onChange={(event) => { setStock(event.target.value); setPage(1); }}>
          <option value="all">Any stock</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
          <option value="low">Low stock</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="newest">Newest update</option>
          <option value="name">Name</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="stock">Stock</option>
        </select>
      </div>
      {!products ? <p>Loading products…</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Updated</th><th></th>
              </tr>
            </thead>
            <tbody>
              {slice.map((product) => (
                <tr key={product.id}>
                  <td>{product.image ? <img src={product.image} alt="" /> : "—"}</td>
                  <td>{product.name}<br /><small>{product.samplePack}</small></td>
                  <td>{product.sku || "—"}</td>
                  <td>{categories.find((item) => item.slug === product.category)?.name || product.category}</td>
                  <td>{formatINR(product.samplePrice)}</td>
                  <td>{product.trackStock === false ? "Not tracked" : product.stock}</td>
                  <td>{statusLabel[product.status] || product.status}</td>
                  <td>{product.updatedAt ? product.updatedAt.slice(0, 10) : "—"}</td>
                  <td><Link to={`/admin/products/${product.id}`}>Edit</Link></td>
                </tr>
              ))}
              {slice.length === 0 ? <tr><td colSpan="9">No products match these filters.</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 ? (
        <div className="admin-pager">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      ) : null}
    </>
  );
}

export function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh } = useCatalogue();
  const [form, setForm] = useState(() => ({ ...empty, packs: standardPacks(null) }));
  const [product, setProduct] = useState(null);
  const [catalogue, setCatalogue] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);

  function load(found) {
    setProduct(found);
    setForm({
      name: found.name,
      slug: found.slug,
      category: found.category,
      summary: found.summary || "",
      detail: found.detail || "",
      price: String(found.samplePrice),
      comparePrice: found.comparePrice ?? "",
      stock: String(found.stock),
      sku: found.sku || "",
      pack: found.samplePack,
      status: found.status,
      ingredients: found.ingredients || "",
      storage: found.storage || "",
      usage: found.usage || "",
      nutrition: found.nutrition || "",
      origin: found.origin || "",
      certifications: found.certifications || "",
      quality: found.quality || "",
      seoTitle: found.seoTitle || "",
      seoDescription: found.seoDescription || "",
      highlights: (found.highlights || []).join("\n"),
      lowStock: found.lowStock ? String(found.lowStock) : "",
      trackStock: found.trackStock !== false,
      featured: Boolean(found.featured),
      bestseller: Boolean(found.bestseller),
      newArrival: Boolean(found.newArrival),
      relatedSlugs: found.relatedSlugs || [],
      bundleSlugs: found.bundleSlugs || [],
      packs: standardPacks(found),
      extraVariants: (found.variants || []).filter((item) => !canonicalPack(item.label)).map((variant) => ({
        id: variant.id,
        label: variant.label,
        sku: variant.sku || "",
        price: String(variant.price),
        comparePrice: variant.comparePrice ?? "",
        stock: String(variant.stock),
        enabled: variant.enabled !== false,
      })),
    });
  }

  useLayoutEffect(() => {
    document.querySelector(".admin-main")?.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    api("/api/admin/products")
      .then((data) => {
        setCatalogue(data.products);
        if (!id) return;
        const found = data.products.find((item) => String(item.id) === id);
        if (!found) {
          setError("That product was not found.");
          return;
        }
        load(found);
        document.querySelector(".admin-main")?.scrollTo(0, 0);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  function update(event) {
    const { name, type, checked, value } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  function setPack(index, patch) {
    setForm((current) => ({
      ...current,
      packs: current.packs.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));
  }

  function payload(status = form.status) {
    const live = form.packs.filter((pack) => pack.enabled);
    const primary = live[0];
    const variants = [...form.packs, ...form.extraVariants].filter((pack) => pack.enabled || pack.price !== "").map((variant) => ({
      id: variant.id || undefined,
      label: variant.label,
      sku: variant.sku,
      enabled: Boolean(variant.enabled),
      price: variant.price === "" ? "" : Number(variant.price),
      comparePrice: variant.comparePrice === "" ? "" : Number(variant.comparePrice),
      stock: Number(variant.stock || 0),
    }));
    return {
      ...form,
      status,
      price: primary ? Number(primary.price) : Number(form.price),
      comparePrice: primary ? (primary.comparePrice === "" ? "" : Number(primary.comparePrice)) : (form.comparePrice === "" ? "" : Number(form.comparePrice)),
      stock: primary ? Number(primary.stock || 0) : Number(form.stock),
      pack: primary ? primary.label : form.pack,
      sku: primary?.sku || form.sku,
      lowStock: form.lowStock === "" ? 0 : Number(form.lowStock),
      variants,
    };
  }

  async function save(event, status) {
    event?.preventDefault();
    const missing = form.packs.find((pack) => pack.enabled && !/^\d+$/.test(String(pack.price)));
    if (missing) {
      setError(`Enter a whole-rupee price for ${missing.label}.`);
      return;
    }
    if (!form.packs.some((pack) => pack.enabled) && !/^\d+$/.test(String(form.price))) {
      setError("Enable a pack size and enter its selling price.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (!id) {
        const data = await api("/api/admin/products", { method: "POST", body: JSON.stringify(payload(status || "draft")) });
        await refresh();
        navigate(`/admin/products/${data.product.id}`, { replace: true });
        return;
      }
      const data = await api(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify(payload(status || form.status)) });
      load(data.product);
      setCatalogue((current) => current.map((item) => (item.id === data.product.id ? data.product : item)));
      await refresh();
      setNotice("Saved. The shop reads this product on the next page load.");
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

  async function moveImage(imageId, direction) {
    const images = product?.images || [];
    const index = images.findIndex((image) => image.id === imageId);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= images.length) return;
    const ids = images.map((image) => image.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(next, 0, moved);
    const data = await api(`/api/admin/products/${id}/images/order`, { method: "POST", body: JSON.stringify({ ids }) });
    setProduct(data.product);
    await refresh();
  }

  async function saveAlt(imageId, alt) {
    const data = await api(`/api/admin/images/${imageId}`, { method: "PATCH", body: JSON.stringify({ alt }) });
    setProduct(data.product);
    setNotice("Image description saved.");
  }

  async function duplicate() {
    setBusy(true);
    setError("");
    try {
      const data = await api(`/api/admin/products/${id}/duplicate`, { method: "POST" });
      await refresh();
      navigate(`/admin/products/${data.product.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct() {
    if (!window.confirm("Delete this product? Past orders keep the name, pack and price from the day they were placed.")) return;
    await api(`/api/admin/products/${id}`, { method: "DELETE" });
    await refresh();
    navigate("/admin/products");
  }

  const others = catalogue.filter((item) => String(item.id) !== String(id));

  return (
    <>
      <div className="section-head">
        <h1>{id ? "Edit product" : "Add product"}</h1>
        {id && product?.status === "active" ? <Link to={`/product/${product.slug}`}>View on the shop</Link> : null}
      </div>
      <form className="desk-form" onSubmit={(event) => save(event)}>
        <div className="desk-grid">
          <div className="desk-card">
            <h2>Basic details</h2>
            <label>Product name<input name="name" value={form.name} onChange={update} required /></label>
            <div className="desk-pair">
              <label>
                Category
                <select name="category" value={form.category} onChange={update}>
                  {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
              </label>
              <label>SKU<input name="sku" value={form.sku} onChange={update} /></label>
            </div>
            <label>Short description<textarea name="summary" rows="2" value={form.summary} onChange={update} /></label>
            <label>Full description<textarea name="detail" rows="4" value={form.detail} onChange={update} /></label>
          </div>

          <div className="desk-card desk-images">
            <h2>Product images</h2>
            {id && product ? (
              <>
                <div className="admin-images">
                  {(product.images || []).map((image, index) => (
                    <figure key={image.id}>
                      <img src={image.path} alt={image.alt} />
                      <figcaption>
                        {image.isMain ? <strong>Main image</strong> : <button type="button" onClick={() => makeMain(image.id)}>Make main</button>}
                        <button type="button" disabled={index === 0} onClick={() => moveImage(image.id, -1)}>Earlier</button>
                        <button type="button" disabled={index === product.images.length - 1} onClick={() => moveImage(image.id, 1)}>Later</button>
                        <label>
                          Alt text
                          <input defaultValue={image.alt} onBlur={(event) => { if (event.target.value !== image.alt) saveAlt(image.id, event.target.value); }} />
                        </label>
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
                      {pending.name}
                      <button className="btn" type="button" onClick={saveImage} disabled={busy}>{busy ? "Saving" : "Save image"}</button>
                      <button type="button" onClick={() => { URL.revokeObjectURL(pending.preview); setPending(null); }}>Cancel</button>
                    </figcaption>
                  </figure>
                ) : null}
              </>
            ) : <p>Save the product first, then add images.</p>}
          </div>

          <div className="desk-card desk-wide">
            <h2>Pack size, price and inventory</h2>
            <p className="quiet">Each pack has its own price. Prices are not calculated from weight. Leave a pack off until you want to sell it.</p>
            {form.pack && !canonicalPack(form.pack) ? <p className="quiet">Currently listed as {form.pack} at {form.price ? `₹${form.price}` : "the saved price"} until a standard pack is enabled.</p> : null}
            <div className="pack-table">
              <div className="pack-head">
                <span>Pack</span>
                <span>Selling price</span>
                <span>MRP</span>
                <span>Stock</span>
                <span>SKU</span>
              </div>
              {form.packs.map((pack, index) => (
                <div className={pack.enabled ? "pack-row is-on" : "pack-row"} key={pack.label}>
                  <label className="switch">
                    <input type="checkbox" checked={pack.enabled} aria-label={`Sell ${pack.label}`} onChange={(event) => setPack(index, { enabled: event.target.checked })} />
                    <span />
                    {pack.label}
                  </label>
                  <label><span className="pack-label">Selling price</span><input inputMode="numeric" aria-label={`${pack.label} selling price`} disabled={!pack.enabled} value={pack.price} onChange={(event) => setPack(index, { price: event.target.value })} /></label>
                  <label><span className="pack-label">MRP</span><input inputMode="numeric" aria-label={`${pack.label} MRP`} disabled={!pack.enabled} value={pack.comparePrice} onChange={(event) => setPack(index, { comparePrice: event.target.value })} /></label>
                  <label><span className="pack-label">Stock</span><input inputMode="numeric" aria-label={`${pack.label} stock`} disabled={!pack.enabled} value={pack.stock} onChange={(event) => setPack(index, { stock: event.target.value })} /></label>
                  <label><span className="pack-label">SKU</span><input aria-label={`${pack.label} SKU`} disabled={!pack.enabled} value={pack.sku} onChange={(event) => setPack(index, { sku: event.target.value })} /></label>
                </div>
              ))}
            </div>
          </div>

          <div className="desk-card">
            <h2>Product information</h2>
            <p className="quiet">Leave a field blank until it can be confirmed. Blank sections stay off the product page.</p>
            <label>Ingredients<textarea name="ingredients" rows="3" value={form.ingredients} onChange={update} /></label>
            <label>Origin<textarea name="origin" rows="2" value={form.origin} onChange={update} /></label>
            <label>Storage instructions<textarea name="storage" rows="2" value={form.storage} onChange={update} /></label>
          </div>

          <div className="desk-card">
            <h2>Display settings</h2>
            <label>
              Status
              <select name="status" value={form.status} onChange={update}>
                <option value="active">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
                {form.status === "inactive" ? <option value="inactive">Inactive</option> : null}
              </select>
            </label>
            <div className="switch-row">
              <label className="switch"><input type="checkbox" name="featured" checked={form.featured} onChange={update} /><span />Featured</label>
              <label className="switch"><input type="checkbox" name="bestseller" checked={form.bestseller} onChange={update} /><span />Bestseller</label>
              <label className="switch"><input type="checkbox" name="newArrival" checked={form.newArrival} onChange={update} /><span />New arrival</label>
            </div>
            <p>Related products</p>
            <RelatedPicker products={others} selected={form.relatedSlugs} onChange={(relatedSlugs) => setForm((current) => ({ ...current, relatedSlugs }))} />
          </div>
        </div>

        <details className="desk-card desk-more">
          <summary>Additional information</summary>
          <label>Key points, one per line<textarea name="highlights" rows="3" value={form.highlights} onChange={update} /></label>
          <label>Nutritional information<textarea name="nutrition" rows="3" value={form.nutrition} onChange={update} /></label>
          <label>Usage<textarea name="usage" rows="2" value={form.usage} onChange={update} /></label>
          <label>Certifications<textarea name="certifications" rows="2" value={form.certifications} onChange={update} /></label>
          <label>Quality notes<textarea name="quality" rows="2" value={form.quality} onChange={update} /></label>
          <label>URL slug<input name="slug" value={form.slug} onChange={update} placeholder="Filled from the name if left blank" /></label>
          <label className="switch"><input type="checkbox" name="trackStock" checked={form.trackStock} onChange={update} /><span />Track inventory</label>
          <label>Low-stock threshold<input name="lowStock" inputMode="numeric" value={form.lowStock} onChange={update} /></label>
          <p>Often chosen with this</p>
          <RelatedPicker products={others} selected={form.bundleSlugs} onChange={(bundleSlugs) => setForm((current) => ({ ...current, bundleSlugs }))} />
          <label>SEO title<input name="seoTitle" value={form.seoTitle} onChange={update} /></label>
          <label>Meta description<textarea name="seoDescription" rows="2" value={form.seoDescription} onChange={update} /></label>
        </details>

        <div className="admin-savebar">
          <button className="btn" type="submit" disabled={busy}>{id ? "Save changes" : "Create product"}</button>
          <Link className="btn btn-line" to="/admin/products">Cancel</Link>
          {id ? <button className="btn btn-line" type="button" disabled={busy} onClick={(event) => save(event, "active")}>Publish</button> : null}
          {id ? <button className="btn btn-line" type="button" disabled={busy} onClick={(event) => save(event, "draft")}>Unpublish</button> : null}
          {id ? <button className="btn btn-line" type="button" disabled={busy} onClick={(event) => save(event, "archived")}>Archive</button> : null}
          {id ? <button className="btn btn-line" type="button" onClick={duplicate} disabled={busy}>Duplicate</button> : null}
          {id ? <button className="text-button" type="button" onClick={removeProduct}>Delete product</button> : null}
        </div>
      </form>

      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {notice ? <p className="form-ok" role="status">{notice}</p> : null}
    </>
  );
}
