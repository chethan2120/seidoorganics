import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { useCatalogue } from "../context/CatalogueContext";
import { DetailSlides } from "../components/DetailSlides";
import { Faq } from "../components/Faq";
import { Newsletter } from "../components/Newsletter";
import { ProductCard } from "../components/ProductCard";
import { ProductRail } from "../components/ProductRail";
import { Seo } from "../components/Seo";
import { Story } from "../components/Story";
import { Testimonials } from "../components/Testimonials";
import { useSoftParallax } from "../components/useSoftParallax";
import { WhySeido } from "../components/WhySeido";

export function Home() {
  const [active, setActive] = useState(0);
  const bgRef = useSoftParallax();
  const { products, error } = useCatalogue();
  const pantry = products.filter((product) => product.featured && Number(product.stock) !== 0).slice(0, 6);
  const best = products.filter((product) => product.bestseller && !product.featured && Number(product.stock) !== 0).slice(0, 4);

  return (
    <>
      <Seo
        title="Seido Organics — Goodness grown naturally"
        description="Seido Organics is an organic food company beginning in Punjab. Explore a sample pantry of wheat, rice, spices, honey and dry fruits."
      />

      <section className="hero-split">
        <div className="hero-main">
          <img ref={bgRef} src="/images/studio/hero-wheat.jpg" alt="A golden wheat field at harvest" fetchPriority="high" width="1600" height="900" />
          <div className="hero-copy">
            <p className="eyebrow on-dark hero-rise">Seido Organics · Punjab</p>
            <h1>
              <span className="line hero-rise">Goodness grown naturally.</span>
              <span className="line italic hero-rise delay-1">Nourishment made for everyone.</span>
            </h1>
            <p className="hero-support hero-rise delay-2">
              Bringing the goodness of nature closer to everyday life through thoughtfully selected food.
            </p>
            <div className="hero-actions hero-rise delay-3">
              <Link className="btn btn-cream" to="/shop">Shop now</Link>
            </div>
          </div>
        </div>
        <div className="hero-panels">
          <Link className="hero-panel" to="/shop/rice">
            <img src="/images/studio/panel-rice.jpg" alt="Basmati rice in a wooden bowl" />
            <span>
              <em>Rice</em>
              <strong>For the everyday pot</strong>
            </span>
          </Link>
          <Link className="hero-panel" to="/shop/honey">
            <img src="/images/studio/panel-honey.jpg" alt="Honey pouring onto a wooden spoon" />
            <span>
              <em>Honey</em>
              <strong>For the morning table</strong>
            </span>
          </Link>
        </div>
      </section>

      <section className="categories" id="categories">
        <div className="wrap">
          <p className="eyebrow">The range</p>
          <h2>Shop by what you cook.</h2>
          <div className="cat-rings">
            {categories.map((category, index) => (
              <Link
                key={category.slug}
                to={`/shop/${category.slug}`}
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
          <div className="cat-feature" aria-hidden="true">
            <img key={categories[active].slug} src={categories[active].image} alt="" />
            <p>{categories[active].name}</p>
          </div>
        </div>
      </section>

      <DetailSlides />

      <section className="featured">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Featured</p>
              <h2>A first selection.</h2>
            </div>
            <Link className="text-link" to="/shop">All foods</Link>
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <ProductRail products={pantry} />
        </div>
      </section>

      <section className="featured best-shelf">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Best selling</p>
              <h2>Four foods at the front of the shelf.</h2>
              <p className="quiet">Chosen from the catalogue that is already on the shop. This is a shelf choice, not a sales figure.</p>
            </div>
            <Link className="text-link" to="/shop?view=bestsellers">View all products</Link>
          </div>
          <div className="best-grid">
            {best.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="promo-set" aria-label="Pantry highlights">
        <Link className="promo-wide" to="/shop/wheat">
          <img src="/images/hero-field.jpg" alt="A wheat field in low evening light" />
          <span>
            <em>Natural grains</em>
            <strong>Wheat for the week’s roti.</strong>
            <i>Shop now</i>
          </span>
        </Link>
        <Link className="promo-tile" to="/shop/spices">
          <img src="/images/studio/pack-spices.jpg" alt="Blank spice pouches with turmeric, cumin and pepper" />
          <span>
            <em>Spices</em>
            <strong>Seeds and bark for the pan.</strong>
            <i>Shop now</i>
          </span>
        </Link>
        <Link className="promo-tile" to="/shop/honey">
          <img src="/images/studio/pack-honey.jpg" alt="A glass jar of honey with a blank label" />
          <span>
            <em>Honey</em>
            <strong>A jar for ordinary mornings.</strong>
            <i>Shop now</i>
          </span>
        </Link>
      </section>

      <Story />

      <section className="intro" id="introduction">
        <div className="wrap">
          <p className="eyebrow">The house</p>
          <h2>Food for an ordinary kitchen.</h2>
          <div className="intro-grid">
            <p className="intro-lead">
              Seido Organics begins in Ferozepur, Punjab. The intention is natural food a household can keep, named for what it is.
            </p>
            <div>
              <p>
                Wheat, rice, spices, honey and dry fruits. The packs and prices on this shop are samples until each one is confirmed. Marks that are still pending stay marked pending.
              </p>
              <Link className="text-link" to="/about">About the company</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="philosophy-band" id="philosophy">
        <div className="wrap philosophy-grid">
          <div>
            <p className="eyebrow on-dark">Our philosophy</p>
            <h2>Good food begins with good intentions.</h2>
          </div>
          <div>
            <p>
              Organic food should be something a household can actually keep, not a special occasion. Fewer claims, clearer food, and a range that can grow past the first market.
            </p>
            <Link className="btn btn-line light" to="/about#philosophy">Read the philosophy</Link>
          </div>
        </div>
      </section>

      <WhySeido />
      <Testimonials />
      <Faq />
      <Newsletter />
    </>
  );
}
