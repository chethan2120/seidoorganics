import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { categories, getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { Mast } from "../components/Mast";
import { ProductCard } from "../components/ProductCard";
import { Seo } from "../components/Seo";

const PAGE_SIZE = 8;

export function Shop() {
  const { products, error } = useCatalogue();
  const { category: categorySlug } = useParams();
  const [params, setParams] = useSearchParams();
  const category = categorySlug ? getCategory(categorySlug) : null;
  const unknown = Boolean(categorySlug) && !category;

  const view = params.get("view") || "";
  const q = params.get("q") || "";
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const stock = params.get("stock") || "";
  const kind = params.get("kind") || "";
  const sort = params.get("sort") || (view === "new" ? "newest" : "");
  const page = Math.max(1, Number(params.get("page")) || 1);

  const ranked = useMemo(
    () => products.map((product, index) => ({ ...product, _order: Number(product.id) || index })),
    [products],
  );

  const bounds = useMemo(() => {
    const values = products.map((product) => Number(product.samplePrice) || 0);
    if (!values.length) return { low: 0, high: 0 };
    return { low: Math.min(...values), high: Math.max(...values) };
  }, [products]);

  const filtered = useMemo(() => {
    let list = ranked;
    if (category) list = list.filter((product) => product.category === category.slug);
    if (view === "bestsellers") list = list.filter((product) => product.bestseller);
    if (view === "featured") list = list.filter((product) => product.featured);
    const needle = q.trim().toLowerCase();
    if (needle) {
      list = list.filter((product) => `${product.name} ${product.summary || ""} ${product.samplePack || ""}`.toLowerCase().includes(needle));
    }
    if (min !== "") list = list.filter((product) => Number(product.samplePrice) >= Number(min));
    if (max !== "") list = list.filter((product) => Number(product.samplePrice) <= Number(max));
    if (stock === "in") list = list.filter((product) => Number(product.stock) > 0);
    if (stock === "out") list = list.filter((product) => Number(product.stock) === 0);
    if (kind === "featured") list = list.filter((product) => product.featured);
    if (kind === "bestseller") list = list.filter((product) => product.bestseller);
    if (kind === "everyday") list = list.filter((product) => !product.featured && !product.bestseller);
    const sorted = list.slice();
    if (sort === "price-asc") sorted.sort((a, b) => Number(a.samplePrice) - Number(b.samplePrice));
    else if (sort === "price-desc") sorted.sort((a, b) => Number(b.samplePrice) - Number(a.samplePrice));
    else if (sort === "newest") sorted.sort((a, b) => b._order - a._order);
    else if (sort === "popular") {
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
      );
    }
    return sorted;
  }, [ranked, category, view, q, min, max, stock, kind, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtering = Boolean(categorySlug || view || q || min || max || stock || kind || (sort && sort !== (view === "new" ? "newest" : "")));

  function setView(value) {
    const next = new URLSearchParams(params);
    if (!value) next.delete("view");
    else next.set("view", value);
    if (value === "new") next.set("sort", "newest");
    next.delete("page");
    setParams(next, { replace: true });
  }

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    next.delete("page");
    setParams(next, { replace: true });
  }

  function goPage(nextPage) {
    const next = new URLSearchParams(params);
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    setParams(next);
  }

  function hrefFor(slug) {
    const next = new URLSearchParams(params);
    next.delete("page");
    const query = next.toString();
    const path = slug ? `/shop/${slug}` : "/shop";
    return query ? `${path}?${query}` : path;
  }

  return (
    <>
      <Seo
        title={category ? `${category.name} · Seido Organics` : "Shop · Seido Organics"}
        description="Browse the Seido Organics pantry: wheat, rice, spices, honey, dry fruits and everyday essentials."
      />
      {category ? (
        <Mast
          tone="mast-shop"
          eyebrow="Shop"
          title={category.name}
          lede={category.text}
          image={category.image}
          alt=""
        />
      ) : (
        <header className="shop-split">
          <div className="shop-split-copy">
            <p className="eyebrow">Shop</p>
            <h1>The pantry, set out to be read.</h1>
            <p>Wheat, rice, spices, honey and dry fruits. Each card names the food, the pack and the price.</p>
            <a className="btn" href="#catalogue">Browse the pantry</a>
          </div>
          <div className="shop-split-art">
            <img src="/images/studio/panel-rice.jpg" alt="Basmati rice in a wooden bowl" />
            <img className="shop-float" src="/images/studio/panel-honey.jpg" alt="" />
          </div>
        </header>
      )}
      <section className="shop-page" id="catalogue">
        <div className="wrap shop-layout">
          <aside className="shop-filters" aria-label="Filter the pantry">
            <div className="shop-filter-head">
              <h2>Filter</h2>
              {filtering ? <Link to="/shop">Clear all</Link> : null}
            </div>

            <details open>
              <summary>Categories</summary>
              <div className="filter-list">
                <Link to={hrefFor("")} aria-current={!categorySlug ? "page" : undefined}>
                  All products
                </Link>
                {categories.map((item) => (
                  <Link key={item.slug} to={hrefFor(item.slug)} aria-current={item.slug === categorySlug ? "page" : undefined}>
                    {item.name}
                  </Link>
                ))}
              </div>
            </details>

            <details>
              <summary>Collection</summary>
              <div className="filter-list">
                {[
                  ["", "All"],
                  ["bestsellers", "Best sellers"],
                  ["new", "New arrivals"],
                  ["featured", "Featured"],
                ].map(([value, label]) => (
                  <button key={label} type="button" className={view === value ? "is-on" : undefined} onClick={() => setView(value)} aria-pressed={view === value}>
                    {label}
                  </button>
                ))}
              </div>
            </details>

            <details>
              <summary>Price</summary>
              <div className="price-filter">
                <label>
                  From
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder={String(bounds.low)}
                    value={min}
                    onChange={(event) => setFilter("min", event.target.value)}
                  />
                </label>
                <label>
                  To
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder={String(bounds.high)}
                    value={max}
                    onChange={(event) => setFilter("max", event.target.value)}
                  />
                </label>
              </div>
            </details>

            <details>
              <summary>Availability</summary>
              <div className="filter-list">
                {[
                  ["", "Any"],
                  ["in", "In stock"],
                  ["out", "Out of stock"],
                ].map(([value, label]) => (
                  <button key={label} type="button" className={stock === value ? "is-on" : undefined} onClick={() => setFilter("stock", value)} aria-pressed={stock === value}>
                    {label}
                  </button>
                ))}
              </div>
            </details>

            <details>
              <summary>Product type</summary>
              <div className="filter-list">
                {[
                  ["", "Any"],
                  ["featured", "Featured"],
                  ["bestseller", "Bestseller"],
                  ["everyday", "Everyday"],
                ].map(([value, label]) => (
                  <button key={label} type="button" className={kind === value ? "is-on" : undefined} onClick={() => setFilter("kind", value)} aria-pressed={kind === value}>
                    {label}
                  </button>
                ))}
              </div>
            </details>
          </aside>

          <div className="shop-results">
            <div className="shop-toolbar">
              <form
                className="shop-search"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                }}
              >
                <label>
                  Search the pantry
                  <input type="search" value={q} placeholder="Name or pack" onChange={(event) => setFilter("q", event.target.value)} />
                </label>
              </form>
              <label className="shop-sort">
                Sort
                <select value={sort} onChange={(event) => setFilter("sort", event.target.value)}>
                  <option value="">Catalogue order</option>
                  <option value="price-asc">Price, low to high</option>
                  <option value="price-desc">Price, high to low</option>
                  <option value="newest">Newest</option>
                  <option value="popular">Popularity</option>
                </select>
              </label>
            </div>
            <p className="quiet shop-count">
              {unknown
                ? "That category is not in the catalogue."
                : `${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}
            </p>
            {error ? <p className="form-error">{error}</p> : null}
            {unknown || filtered.length === 0 ? (
              <p className="quiet">Nothing matches these filters.</p>
            ) : (
              <div className="catalogue-grid">
                {visible.map((product) => (
                  <ProductCard key={product.slug} product={product} catalogue />
                ))}
              </div>
            )}
            {pages > 1 ? (
              <nav className="shop-pages" aria-label="Catalogue pages">
                <button type="button" onClick={() => goPage(safePage - 1)} disabled={safePage <= 1}>
                  Previous
                </button>
                {Array.from({ length: pages }, (_, index) => (
                  <button key={index + 1} type="button" className={safePage === index + 1 ? "is-on" : undefined} onClick={() => goPage(index + 1)} aria-current={safePage === index + 1 ? "page" : undefined}>
                    {index + 1}
                  </button>
                ))}
                <button type="button" onClick={() => goPage(safePage + 1)} disabled={safePage >= pages}>
                  Next
                </button>
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
