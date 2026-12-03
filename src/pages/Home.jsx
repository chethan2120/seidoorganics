import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { useBusiness } from "../context/SettingsContext";
import { Faq } from "../components/Faq";
import { HomeShelf } from "../components/HomeShelf";
import { Newsletter } from "../components/Newsletter";
import { Seo } from "../components/Seo";
import { Testimonials } from "../components/Testimonials";
import { WhySeido } from "../components/WhySeido";

function bySort(list, flag, key) {
  return list
    .filter((product) => product[flag])
    .sort((a, b) => (Number(a[key]) || 0) - (Number(b[key]) || 0) || a.name.localeCompare(b.name))
    .slice(0, 4);
}

function freshArrivals(list) {
  const dated = list.filter((product) => product.createdAt && Number.isFinite(Date.parse(product.createdAt)));
  if (dated.length < 2) return [];
  const times = dated.map((product) => Date.parse(product.createdAt));
  const oldest = Math.min(...times);
  const newest = Math.max(...times);
  if (newest - oldest < 60 * 1000) return [];
  return dated
    .filter((product) => Date.parse(product.createdAt) > oldest + 60 * 1000)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 4);
}

export function Home() {
  const [active, setActive] = useState(0);
  const { products, error } = useCatalogue();
  const business = useBusiness();
  const best = bySort(products, "bestseller", "bestsellerSort");
  const featured = bySort(products, "featured", "featuredSort");
  const arrivals = freshArrivals(products);

  return (
    <>
      <Seo
        title="Seido Organics — Goodness grown naturally"
        description="Seido Organics is an organic food company beginning in Punjab. Explore a sample pantry of wheat, rice, spices, honey and dry fruits."
      />

      <section className="home-stage">
        <div className="home-stage-main">
          <img className="home-stage-photo" src="/images/look/hero-wheat.jpg" alt="A golden wheat field at harvest" fetchPriority="high" width="1600" height="900" />
          <div className="home-stage-copy">
            <p className="eyebrow on-dark hero-rise">Seido Organics · Punjab</p>
            <h1 className="hero-rise">Goodness grown naturally.</h1>
            <p className="home-stage-lead hero-rise delay-1">Nourishment made for everyone.</p>
            <Link className="btn hero-rise delay-2" to="/shop">Shop now</Link>
          </div>
        </div>
        <div className="home-stage-side">
          <Link className="home-stage-panel" to="/shop?category=wheat">
            <img src="/images/look/promo-flour.jpg" alt="A plain kraft bag of wheat flour beside wheat ears" />
            <span>
              <em>Pure and natural</em>
              <strong>Wheat flour</strong>
              <b>Shop now</b>
            </span>
          </Link>
          <Link className="home-stage-panel" to="/shop?category=honey">
            <img src="/images/look/promo-honey.jpg" alt="A glass jar of honey with a blank label" />
            <span>
              <em>Organic honey</em>
              <strong>From nature</strong>
              <b>Shop now</b>
            </span>
          </Link>
        </div>
      </section>

      <section className="categories" id="categories">
        <div className="wrap">
          <p className="eyebrow">Shop by category</p>
          <h2>Shop by what you cook.</h2>
          <p className="quiet">Six parts of the range. Choose one and the shop opens on that shelf.</p>
          <div className="cat-rings">
            {categories.map((category, index) => (
              <Link
                key={category.slug}
                to={`/shop?category=${category.slug}`}
                className={index === active ? "cat-ring is-on" : "cat-ring"}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <img src={category.image} alt="" />
                <strong>{category.name}</strong>
                <em>{category.text}</em>
              </Link>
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
          title="Four foods at the front of the shelf."
          note="Chosen by the desk. This is a shelf choice, not a sales figure."
          to="/shop?view=bestsellers"
          linkLabel="View all"
          products={best}
          empty="The desk has not marked any best sellers yet."
        />
      ) : null}

      <section className="house-banner" id="introduction">
        <img src="/images/look/house-land.jpg" alt="Fields and a farmhouse in warm evening light" />
        <div className="house-banner-copy">
          <p className="eyebrow on-dark">The house</p>
          <h2>Where goodness lives.</h2>
          <p>Seido Organics begins in Ferozepur, Punjab. The intention is natural food a household can keep, named for what it is.</p>
          <Link className="btn btn-cream" to="/about">About the company</Link>
        </div>
      </section>

      <section className="home-philo" id="philosophy">
        <div className="home-philo-grid">
          <div>
            <p className="eyebrow">Our philosophy</p>
            <h2>Good food begins with good intentions.</h2>
            <p>
              Organic food should be something a household can actually keep. Fewer claims, clearer food, and a range that can grow past the first market.
            </p>
            <Link className="btn" to="/about#philosophy">Read the philosophy</Link>
          </div>
          <figure>
            <img src="/images/look/philosophy-still.jpg" alt="Wheat berries, flour, rice and plain paper sacks on a wooden table" />
          </figure>
        </div>
      </section>

      {business.showNewArrivals !== false ? (
        <HomeShelf
          id="new-arrivals"
          tone="shelf-new"
          eyebrow="New arrivals"
          title="Added after the first catalogue."
          note="Only products with a later creation date appear here."
          to="/shop?view=new"
          linkLabel="View all"
          products={arrivals}
          empty="No product has been added since the catalogue was first set."
        />
      ) : null}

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

      <WhySeido />
      <Testimonials />
      <Faq />
      <Newsletter />
    </>
  );
}
