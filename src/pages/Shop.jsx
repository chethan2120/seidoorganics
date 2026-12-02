import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { categories, getCategory } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { Mast } from "../components/Mast";
import { ProductCard } from "../components/ProductCard";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";

export function Shop() {
  const { products, error } = useCatalogue();
  const { category: categorySlug } = useParams();
  const category = categorySlug ? getCategory(categorySlug) : null;
  const unknown = Boolean(categorySlug) && !category;

  const list = useMemo(() => {
    if (!category) return products;
    return products.filter((product) => product.category === category.slug);
  }, [category, products]);

  return (
    <>
      <Seo
        title={category ? `${category.name} · Seido Organics` : "Shop · Seido Organics"}
        description="Browse the Seido Organics pantry: wheat, rice, spices, honey, dry fruits and everyday essentials."
      />
      <Mast
        tone="mast-shop"
        eyebrow="Shop"
        title={category ? category.name : "The pantry."}
        lede={category ? category.text : "Wheat, rice, spices, honey and dry fruits, listed as named. Read each page before you buy."}
        image="/images/spices-bowls.jpg"
        alt="Ground spices and whole seeds arranged on spoons"
        action={
          category ? null : (
            <a className="btn" href="#catalogue">
              Browse the pantry
            </a>
          )
        }
      />
      <section className="shop-page" id="catalogue">
        <div className="wrap">
          <div className="shop-tools">
            <div className="chip-row" role="navigation" aria-label="Categories">
              <Link to="/shop" className={!categorySlug ? "is-on" : undefined} aria-current={!categorySlug ? "page" : undefined}>
                All
              </Link>
              {categories.map((item) => (
                <Link key={item.slug} to={`/shop/${item.slug}`} className={item.slug === categorySlug ? "is-on" : undefined} aria-current={item.slug === categorySlug ? "page" : undefined}>
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {error ? <p className="form-error">{error}</p> : null}
          {unknown ? (
            <p className="quiet">That category is not in the catalogue. Choose another, or view everything.</p>
          ) : list.length === 0 ? (
            <p className="quiet">Nothing is listed in this category yet.</p>
          ) : (
            <div className="product-grid">
              {list.map((product, index) => (
                <Reveal key={product.slug} delay={(index % 3) * 60}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
