import { useMemo } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { ProductCard } from "../components/ProductCard";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";

const PAGE_SIZE = 8;

const shopTabs = [
  { slug: "", label: "All" },
  { slug: "wheat", label: "Wheat Flour" },
  { slug: "rice", label: "Rice" },
  { slug: "spices", label: "Spices" },
  { slug: "honey", label: "Honey" },
  { slug: "dry-fruits", label: "Dry Fruits" },
  { slug: "essentials", label: "Others" },
];

export function Shop() {
  const { products, error } = useCatalogue();
  const { category: categorySlug } = useParams();
  const [params, setParams] = useSearchParams();
  const categoryParam = params.get("category") || "";
  const category = categoryParam ? getCategory(categoryParam) : null;
  const unknown = Boolean(categoryParam) && !category;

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

  const filtered = useMemo(() => {
    let list = ranked;
    if (category) list = list.filter((product) => product.category === category.slug);
    if (view === "bestsellers") list = list.filter((product) => product.bestseller);
    if (view === "featured") list = list.filter((product) => product.featured);
    if (view === "new") list = list.filter((product) => product.newArrival);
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
    else if (sort === "newest") {
      sorted.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0) || b._order - a._order);
    }
    else if (sort === "popular") {
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
      );
    }
    return sorted;
  }, [ranked, category, view, q, min, max, stock, kind, sort]);

  if (categorySlug && getCategory(categorySlug)) {
    const next = new URLSearchParams(params);
    next.set("category", categorySlug);
    next.delete("page");
    return <Navigate to={`/shop?${next.toString()}`} replace />;
  }

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function goPage(nextPage) {
    const next = new URLSearchParams(params);
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    setParams(next);
  }

  function setCategory(slug) {
    const next = new URLSearchParams(params);
    if (!slug) next.delete("category");
    else next.set("category", slug);
    next.delete("page");
    setParams(next, { replace: true });
  }

  return (
    <>
      <Seo
        title={category ? `${category.name} · Seido Organics` : "Shop · Seido Organics"}
        description="Browse the Seido Organics pantry: wheat, rice, spices, honey, dry fruits and everyday essentials."
      />
      <header className="photo-banner shop-photo">
        <img src="/images/look/shop-sack.jpg" alt="An open sack of rice with grains scattered beside it" />
        <div className="photo-banner-copy">
          <p className="eyebrow on-dark hero-rise">Shop</p>
          <h1 className="hero-rise delay-1">
            <span className="pane-line">Shop organic.</span>
            <span className="pane-line">Live healthier.</span>
          </h1>
          <p className="hero-rise delay-2">Nature’s best, delivered to your home.</p>
          <a className="btn hero-rise delay-3" href="#catalogue">Explore products</a>
        </div>
      </header>
      <div className="wrap shop-pills" role="tablist" aria-label="Categories">
        {shopTabs.map((item) => {
          const on = item.slug ? item.slug === categoryParam : !categoryParam;
          return (
            <button
              key={item.label}
              type="button"
              role="tab"
              className={on ? "is-on" : undefined}
              aria-selected={on}
              onClick={() => setCategory(item.slug)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <section className="shop-page" id="catalogue">
        <div className="wrap shop-results">
          <p className="quiet shop-count">
            {unknown
              ? "That category is not in the catalogue."
              : `${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}
          </p>
          {error ? <p className="form-error">{error}</p> : null}
          {unknown || filtered.length === 0 ? (
            <p className="quiet">Nothing is listed in this category yet.</p>
          ) : (
            <div className="catalogue-grid">
              {visible.map((product, index) => (
                <Reveal key={product.slug} delay={Math.min(index, 3) * 90}>
                  <ProductCard product={product} catalogue />
                </Reveal>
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
      </section>
    </>
  );
}
