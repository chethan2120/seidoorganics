import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { SAMPLE_NOTICE } from "../data/site";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatINR } from "../lib/money";
import { ProductCard } from "../components/ProductCard";
import { Qty } from "../components/Qty";
import { Seo } from "../components/Seo";
import { NotFound } from "./NotFound";

export function Product() {
  const { slug } = useParams();
  const { products, getProduct, ready, error } = useCatalogue();
  const product = getProduct(slug);
  const navigate = useNavigate();
  const { add, openDrawer } = useCart();
  const { has, toggle } = useWishlist();
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setShot(0);
    setQty(1);
  }, [slug]);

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
  if (!product) return <NotFound />;

  const category = getCategory(product.category);
  const related = products.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 3);
  const photos = product.images?.length ? product.images : [{ id: "main", path: product.image, alt: product.alt }];
  const photo = photos[Math.min(shot, photos.length - 1)] || photos[0];
  const stock = Number(product.stock) || 0;
  const max = Math.min(20, stock);

  function addToCart() {
    add(product, qty);
    setAdded(true);
  }

  function buyNow() {
    add(product, qty);
    navigate("/checkout");
  }

  return (
    <>
      <Seo title={`${product.name} · Seido Organics`} description={`${product.summary} Sample pack ${product.samplePack}.`} />
      <article className="product-page">
        <div className="wrap product-layout">
          <div className="product-frame">
            {photo?.path ? <img src={photo.path} alt={photo.alt || product.alt} /> : <p className="quiet">No photograph has been added yet.</p>}
            {photos.length > 1 ? (
              <div className="product-thumbs">
                {photos.map((item, index) => (
                  <button key={item.id} type="button" className={index === shot ? "is-on" : undefined} onClick={() => setShot(index)}>
                    <img src={item.path} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="product-detail">
            <p className="eyebrow">
              {category ? <Link to={`/shop?category=${category.slug}`}>{category.name}</Link> : "Pantry"}
            </p>
            <h1>{product.name}</h1>
            <p className="hero-support dark">{product.summary}</p>
            {product.detail ? <p>{product.detail}</p> : null}
            <p className="price large">
              <span>Price</span> {formatINR(product.samplePrice)}
              {product.comparePrice > product.samplePrice ? <span className="pack"><s>{formatINR(product.comparePrice)}</s></span> : null}
              <span className="pack">{product.samplePack}</span>
              {product.sku ? <span className="pack">SKU {product.sku}</span> : null}
            </p>
            {stock === 0 ? <p className="form-error">Out of stock</p> : null}
            <p className="sample-banner">{SAMPLE_NOTICE}</p>
            <div className="buy-row">
              {max > 0 ? <Qty value={qty} onChange={(value) => setQty(Math.min(max, Math.max(1, value)))} /> : null}
              <button className={added ? "btn is-added" : "btn"} type="button" onClick={addToCart} disabled={max < 1}>
                {max < 1 ? "Out of stock" : "Add to cart"}
              </button>
              <button className="btn btn-line" type="button" onClick={buyNow} disabled={max < 1}>
                Buy now
              </button>
              <button
                className={has(product.slug) ? "btn btn-line is-saved" : "btn btn-line"}
                type="button"
                aria-pressed={has(product.slug)}
                onClick={() => toggle(product)}
              >
                {has(product.slug) ? "Saved" : "Save"}
              </button>
              <Link className="btn btn-line" to={`/bulk?product=${product.slug}`}>
                Bulk order
              </Link>
            </div>
            <p className="quiet">
              Quantity here is the number of listed packs, up to the stock on hand and no more than 20. A different weight is not priced, so use Bulk order for that.
            </p>
            {product.ingredients ? <><h2>Ingredients</h2><p>{product.ingredients}</p></> : null}
            {product.storage ? <><h2>Storage</h2><p>{product.storage}</p></> : null}
            {product.usage ? <><h2>Usage</h2><p>{product.usage}</p></> : null}
            {added ? (
              <p className="form-ok" role="status">
                {qty} added.{" "}
                <button type="button" className="text-button" onClick={openDrawer}>
                  View cart
                </button>
              </p>
            ) : null}
          </div>
        </div>
        {related.length > 0 ? (
          <div className="wrap related">
            <h2>More in {category ? category.name : "this range"}</h2>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        ) : null}
      </article>
    </>
  );
}
