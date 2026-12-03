/* Previous homepage composition, kept so this redesign can be removed. Not imported by the app. */
import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { useBusiness } from "../context/SettingsContext";
import { Faq } from "../components/Faq";
import { HomeShelf } from "../components/HomeShelf";
import { Newsletter } from "../components/Newsletter";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { Testimonials } from "../components/Testimonials";
import { WhySeido } from "../components/WhySeido";
import { SoftImage } from "../components/useSoftParallax";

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

      <section className="home-stage">
        <div className="home-stage-main">
          <SoftImage className="home-stage-photo" amount={8} src="/images/look/hero-harvest.jpg" alt="A farmer harvesting wheat in a golden field" fetchPriority="high" width="1800" height="1012" />
          <div className="home-stage-copy">
            <h1 className="hero-rise">Goodness Grown Naturally.</h1>
            <p className="home-stage-lead hero-rise delay-1">Nourishment Made for Everyone.</p>
            <Link className="btn hero-rise delay-2" to="/shop">Shop Now →</Link>
          </div>
        </div>
        <div className="home-stage-side">
          <Link className="home-stage-panel" to="/shop?category=wheat">
            <img src="/images/look/promo-flour-bowl.jpg" alt="A ceramic bowl of wheat flour with wheat ears and grains" />
            <span>
              <strong>Pure & Natural Wheat Flour</strong>
              <b>Shop Now →</b>
            </span>
          </Link>
          <Link className="home-stage-panel" to="/shop?category=honey">
            <img src="/images/look/promo-honey-dipper.jpg" alt="A glass jar of honey beside a wooden dipper" />
            <span>
              <strong>Organic Honey from Nature</strong>
              <b>Shop Now →</b>
            </span>
          </Link>
        </div>
      </section>

      <section className="categories" id="categories">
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
        <Reveal className="house-banner-copy">
          <p className="eyebrow on-dark">The house</p>
          <h2>Where goodness lives.</h2>
          <p>Seido Organics begins in Ferozepur, Punjab. The intention is natural food a household can keep, named for what it is.</p>
          <Link className="btn btn-cream" to="/about">About the company</Link>
        </Reveal>
      </section>

      <section className="home-philo" id="philosophy">
        <div className="home-philo-grid">
          <Reveal>
            <p className="eyebrow">Our philosophy</p>
            <h2>Good food begins with good intentions.</h2>
            <p>
              Organic food should be something a household can actually keep. Fewer claims, clearer food, and a range that can grow past the first market.
            </p>
            <Link className="btn" to="/about#philosophy">Read the philosophy</Link>
          </Reveal>
          <figure>
            <SoftImage amount={12} src="/images/look/philosophy-still.jpg" alt="Wheat berries, flour, rice and plain paper sacks on a wooden table" />
          </figure>
        </div>
      </section>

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
