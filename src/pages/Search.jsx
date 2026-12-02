import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { ProductCard } from "../components/ProductCard";
import { Seo } from "../components/Seo";

export function Search() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") || "";
  const { products } = useCatalogue();
  const [value, setValue] = useState(initial);
  const query = params.get("q") || "";
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((product) => {
      const category = getCategory(product.category);
      return [product.name, product.summary, product.samplePack, category?.name || ""].join(" ").toLowerCase().includes(q);
    });
  }, [products, query]);

  function onSubmit(event) {
    event.preventDefault();
    setParams(value.trim() ? { q: value.trim() } : {});
  }

  return (
    <section className="plain-page">
      <Seo title={query ? `Search: ${query} · Seido Organics` : "Search · Seido Organics"} description="Search the sample Seido Organics catalogue." />
      <div className="wrap">
        <p className="eyebrow">Search</p>
        <h1>{query ? `Results for “${query}”` : "Search the pantry."}</h1>
        <form className="search-page-form" onSubmit={onSubmit} role="search">
          <label className="visually-hidden" htmlFor="page-search">
            Search products
          </label>
          <input id="page-search" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Wheat, honey, turmeric…" />
          <button className="btn" type="submit">
            Search
          </button>
        </form>
        {query && results.length === 0 ? <p className="quiet">No sample products match that.</p> : null}
        <div className="product-grid">
          {results.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
