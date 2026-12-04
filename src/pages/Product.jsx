import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { useBusiness } from "../context/SettingsContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR } from "../lib/money";
import { ProductCard } from "../components/ProductCard";
import { Qty } from "../components/Qty";
import { Seo } from "../components/Seo";
import { NotFound } from "./NotFound";

const RECENT_KEY = "seido-recent";

function readRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function remember(slug) {
  const next = [slug, ...readRecent().filter((item) => item !== slug)].slice(0, 8);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function discount(price, compare) {
  if (!compare || compare <= price) return 0;
  return Math.round((1 - price / compare) * 100);
}

export function Product() {
  const { slug } = useParams();
  const { products, getProduct, ready, error } = useCatalogue();
  const business = useBusiness();
  const product = getProduct(slug);
  const navigate = useNavigate();
  const { add, openDrawer, items, setQty: setCartQty } = useCart();
  const { has, toggle } = useWishlist();
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [variantId, setVariantId] = useState(0);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setShot(0);
    setQty(1);
    setAdded(false);
    setZoom(false);
    setVariantId(0);
    setRecent(readRecent().filter((item) => item !== slug));
    if (slug) remember(slug);
  }, [slug]);

  useEffect(() => {
    if (!zoom) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setZoom(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  if (!ready) {
    return (
      <section className="plain-page">
        <p className="wrap">Loading the pantry…</p>
      </section>
    );
  }
  if (error) {
    return (
      <section className="plain-page">
        <p className="wrap form-error">{error}</p>
      </section>
    );
  }
  if (!product || product.status === "draft" || product.status === "inactive" || product.status === "archived") return <NotFound />;

  const category = getCategory(product.category);
  const photos = product.images?.length ? product.images : (product.image ? [{ id: "main", path: product.image, alt: product.alt }] : []);
  const photo = photos[Math.min(shot, Math.max(photos.length - 1, 0))] || null;
  const variants = product.variants || [];
  const variant = variants.find((item) => item.id === variantId) || variants[0] || null;
  const price = variant ? variant.price : product.samplePrice;
  const compare = variant ? variant.comparePrice : product.comparePrice;
  const pack = variant ? variant.label : product.samplePack;
  const sku = variant?.sku || product.sku;
  const stock = variant ? Number(variant.stock) : Number(product.stock) || 0;
  const tracked = product.trackStock !== false;
  const max = tracked ? Math.min(20, stock) : 20;
  const lineId = variant ? `${product.slug}::${variant.id}` : product.slug;
  const inCart = items.find((item) => item.id === lineId)?.qty || 0;
  const off = discount(price, compare);
  const highlights = product.highlights || [];

  const bySlug = (list) => (list || []).map((item) => products.find((productItem) => productItem.slug === item)).filter(Boolean);
  const bundle = bySlug(product.bundleSlugs).filter((item) => item.slug !== product.slug).slice(0, 3);
  const picked = bySlug(product.relatedSlugs).filter((item) => item.slug !== product.slug);
  const sameCategory = products.filter((item) => item.category === product.category && item.slug !== product.slug);
  const related = (picked.length ? picked : sameCategory).slice(0, 4);
  const similar = picked.length ? sameCategory.filter((item) => !picked.some((chosen) => chosen.slug === item.slug)).slice(0, 4) : [];
  const viewed = recent.map((item) => products.find((productItem) => productItem.slug === item)).filter(Boolean).slice(0, 4);

  const notes = [
    product.detail ? { id: "overview", title: "Overview", body: product.detail } : null,
    product.ingredients ? { id: "ingredients", title: "Ingredients", body: product.ingredients } : null,
    product.nutrition ? { id: "nutrition", title: "Nutritional information", body: product.nutrition } : null,
    product.origin ? { id: "origin", title: "Origin and sourcing", body: product.origin } : null,
    product.usage ? { id: "usage", title: "How to use it", body: product.usage } : null,
    product.storage ? { id: "storage", title: "Storage instructions", body: product.storage } : null,
    product.certifications || product.quality
      ? { id: "quality", title: "Certifications and quality", body: [product.certifications, product.quality].filter(Boolean).join("\n\n") }
      : null,
  ].filter(Boolean);

  function addToCart() {
    add(product, qty, variant);
    setAdded(true);
  }

  function buyNow() {
    add(product, qty, variant);
    navigate("/checkout");
  }

  return (
    <>
      <Seo
        title={product.seoTitle || `${product.name} · Seido Organics`}
        description={product.seoDescription || product.summary || `${product.name}, ${pack}.`}
      />
      <article className="product-page pdp">
        <div className="wrap pdp-top">
          <div className="pdp-gallery">
            <div className="pdp-frame">
              {photo?.path ? (
                <button type="button" className="pdp-zoom" onClick={() => setZoom(true)} aria-label="View a larger photograph">
                  <img src={photo.path} alt={photo.alt || product.alt || product.name} />
                </button>
              ) : (
                <p className="quiet">No photograph has been added yet.</p>
              )}
            </div>
            {photos.length > 1 ? (
              <div className="pdp-thumbs" role="list">
                {photos.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="listitem"
                    className={index === shot ? "is-on" : undefined}
                    aria-label={`Photograph ${index + 1}`}
                    onClick={() => setShot(index)}
                  >
                    <img src={item.path} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
            {highlights.length ? (
              <ul className="pdp-points">
                {highlights.map((point) => <li key={point}>{point}</li>)}
              </ul>
            ) : null}
          </div>

          <div className="pdp-buy">
            <p className="eyebrow">
              {category ? <Link to={`/shop?category=${category.slug}`}>{category.name}</Link> : "Pantry"}
            </p>
            <h1>{product.name}</h1>
            <p className="pdp-price">
              <strong>{formatINR(price)}</strong>
              {off ? <s>{formatINR(compare)}</s> : null}
              {off ? <em>{off}% less than MRP</em> : null}
              <span>{pack}</span>
            </p>
            {product.summary ? <p className="pdp-summary">{product.summary}</p> : null}
            {variants.length ? (
              <div className="pdp-variants">
                <p>Pack</p>
                <div>
                  {variants.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`${variant?.id === item.id ? "is-on" : ""} ${Number(item.stock) < 1 ? "is-out" : ""}`.trim()}
                      onClick={() => { setVariantId(item.id); setQty(1); setAdded(false); }}
                    >
                      <span>{item.label}</span>
                      <strong>{formatINR(item.price)}</strong>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <p className={tracked && max < 1 ? "pdp-stock is-out" : "pdp-stock"}>
              {tracked ? (max < 1 ? "Out of stock" : `${stock} in stock`) : "Available to order"}
              {sku ? <span>SKU {sku}</span> : null}
            </p>
            <div className="pdp-actions">
              {inCart > 0 ? (
                <div className="qty card-qty" role="group" aria-label={`${product.name} in the cart`}>
                  <button type="button" onClick={() => setCartQty(lineId, inCart - 1)} aria-label={`Decrease ${product.name}`}>−</button>
                  <span aria-live="polite">{inCart}</span>
                  <button type="button" onClick={() => setCartQty(lineId, inCart + 1)} disabled={inCart >= max} aria-label={`Increase ${product.name}`}>+</button>
                </div>
              ) : (
                <>
                  {max > 0 ? <Qty value={qty} onChange={(value) => setQty(Math.min(max, Math.max(1, value)))} /> : null}
                  <button className="btn" type="button" onClick={addToCart} disabled={max < 1}>
                    {max < 1 ? "Out of stock" : "Add to cart"}
                  </button>
                </>
              )}
              <button className="btn btn-line" type="button" onClick={buyNow} disabled={max < 1}>Buy now</button>
              <button
                className={has(product.slug) ? "btn btn-line is-saved" : "btn btn-line"}
                type="button"
                aria-pressed={has(product.slug)}
                onClick={() => toggle(product)}
              >
                {has(product.slug) ? "Saved" : "Save"}
              </button>
            </div>
            {added ? (
              <p className="form-ok" role="status">
                {qty} added.{" "}
                <button type="button" className="text-button" onClick={openDrawer}>View cart</button>
              </p>
            ) : null}
            <p className="pdp-note">
              {tracked ? "Quantity is limited to the stock on hand, and to 20 packs." : "Quantity is limited to 20 packs."}
              {" "}
              {business.deliveryCharge ? `Checkout adds a delivery charge of ${formatINR(business.deliveryCharge)}.` : "No delivery charge is set."}
              {" "}A delivery area has not been published.
            </p>
            <p className="pdp-note">
              <Link to={`/bulk?product=${product.slug}`}>Ask about a bulk order</Link> when the listed pack is not the quantity you need.
            </p>
          </div>
        </div>

        {notes.length ? (
          <div className="wrap pdp-notes">
            {notes.map((note) => (
              <details key={note.id} open={note.id === notes[0].id}>
                <summary>{note.title}</summary>
                {note.body.split(/\n{2,}/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </details>
            ))}
          </div>
        ) : null}

        {bundle.length ? (
          <section className="wrap pdp-rail">
            <h2>Often chosen with this</h2>
            <div className="product-grid">
              {bundle.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </section>
        ) : null}
        {related.length ? (
          <section className="wrap pdp-rail">
            <h2>{picked.length ? "Related products" : `More in ${category ? category.name : "this range"}`}</h2>
            <div className="product-grid">
              {related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </section>
        ) : null}
        {similar.length ? (
          <section className="wrap pdp-rail">
            <h2>More from {category ? category.name : "this range"}</h2>
            <div className="product-grid">
              {similar.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </section>
        ) : null}
        {viewed.length ? (
          <section className="wrap pdp-rail">
            <h2>Recently viewed</h2>
            <div className="product-grid">
              {viewed.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </section>
        ) : null}

        {zoom && photo?.path ? (
          <div className="pdp-lightbox" role="dialog" aria-modal="true" aria-label={product.name}>
            <button type="button" className="pdp-lightbox-close" onClick={() => setZoom(false)}>Close</button>
            <img src={photo.path} alt={photo.alt || product.name} />
          </div>
        ) : null}
      </article>
    </>
  );
}
