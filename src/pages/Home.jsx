import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { useBusiness } from "../context/SettingsContext";
import { Faq } from "../components/Faq";
import { FieldJourney } from "../components/FieldJourney";
import { HomeShelf } from "../components/HomeShelf";
import { Newsletter } from "../components/Newsletter";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { Testimonials } from "../components/Testimonials";
import { GoodHealth } from "../components/GoodHealth";
import { HeroStage } from "../components/HeroStage";
import { WhySeido } from "../components/WhySeido";

function bySort(list, flag, key) {
  return list
    .filter((product) => product[flag])
    .sort((a, b) => (Number(a[key]) || 0) - (Number(b[key]) || 0) || a.name.localeCompare(b.name))
    .slice(0, 4);
}

export function Home() {
  const [active, setActive] = useState(0);
  const { products, error } = useCatalogue();
  const business = useBusiness();
  const best = bySort(products, "bestseller", "bestsellerSort");
  const featured = bySort(products, "featured", "featuredSort");
  const arrivals = bySort(products, "newArrival", "newArrivalSort");

  return (
    <>
      <Seo
        title="Seido Organics — Goodness grown naturally"
        description="Seido Organics is an organic food company beginning in Punjab. Explore a sample pantry of wheat, rice, spices, honey and dry fruits."
      />

      <HeroStage />

      <section className="categories is-clean" id="categories">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Shop by category</p>
            <h2>Shop by what you cook.</h2>
            <p className="quiet">Six parts of the range. Choose one and the shop opens on that shelf.</p>
          </Reveal>
          <div className="cat-rings">
            {categories.map((category, index) => (
              <Reveal key={category.slug} delay={Math.min(index, 3) * 90}>
                <Link
                  to={`/shop?category=${category.slug}`}
                  className={index === active ? "cat-ring is-on" : "cat-ring"}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <img src={category.image} alt="" />
                  <strong>{category.name}</strong>
                  <em>{category.text}</em>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {error ? (
        <p className="form-error wrap">{error}</p>
      ) : null}

      {business.showBestsellers !== false ? (
        <HomeShelf
          id="best-sellers"
          tone="shelf-best"
          eyebrow="Best sellers"
          title="Popular choices."
          note="Chosen by the desk. This is a shelf choice, not a sales figure."
          to="/shop?view=bestsellers"
          linkLabel="View all"
          products={best}
          empty="The desk has not marked any best sellers yet."
          bulk
        />
      ) : null}

      <GoodHealth />

      {business.showFeatured !== false ? (
        <HomeShelf
          id="featured-shelf"
          tone="shelf-feature"
          eyebrow="Featured"
          title="A first selection."
          note="Selected by the desk for the front of the shop."
          to="/shop?view=featured"
          linkLabel="View all"
          products={featured}
          empty="The desk has not marked any featured products yet."
        />
      ) : null}

      <FieldJourney />
      <WhySeido />

      {business.showNewArrivals !== false ? (
        <HomeShelf
          id="new-arrivals"
          tone="shelf-new"
          eyebrow="New arrivals"
          title="Chosen for the new shelf."
          note="Marked by the desk. This is a shelf choice, not a sales figure."
          to="/shop?view=new"
          linkLabel="View all"
          products={arrivals}
          empty="The desk has not marked any new arrivals yet."
        />
      ) : null}

      <Testimonials />

      <section className="pantry-close" aria-labelledby="shelves-title">
        <Reveal className="pantry-copy">
          <p className="eyebrow">The shelves</p>
          <h2 id="shelves-title">A little goodness for every shelf.</h2>
          <p className="pantry-lead">
            Explore wholesome everyday essentials, thoughtfully sourced and brought together for your kitchen.
          </p>
          <div className="pantry-links">
            <Link to="/shop?category=rice">Grains &amp; Millets</Link>
            <Link to="/shop?category=essentials">Pulses &amp; Lentils</Link>
            <Link to="/shop?category=spices">Spices &amp; Essentials</Link>
          </div>
          <Link className="btn" to="/shop">Explore Our Collection</Link>
        </Reveal>
        <Reveal className="pantry-stage" delay={120}>
          <span className="pantry-wash" aria-hidden="true" />
          <img className="pantry-piece pantry-rice" src="/images/look/p-basmati.jpg" alt="Basmati rice" />
          <img className="pantry-piece pantry-honey" src="/images/look/p-honey.jpg" alt="Natural honey" />
          <img className="pantry-piece pantry-turmeric" src="/images/look/p-turmeric.jpg" alt="Turmeric" />
          <img className="pantry-piece pantry-atta" src="/images/look/p-atta.jpg" alt="Whole wheat atta" />
          <img className="pantry-piece pantry-moong" src="/images/look/p-moong.jpg" alt="Whole moong" />
          <img className="pantry-piece pantry-wheat" src="/images/look/p-wheat.jpg" alt="" />
          <img className="pantry-piece pantry-cumin" src="/images/look/p-cumin.jpg" alt="" />
        </Reveal>
      </section>

      <Faq />
      <Newsletter />
    </>
  );
}
