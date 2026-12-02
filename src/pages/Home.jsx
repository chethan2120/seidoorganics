import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { articles } from "../data/journal";
import { useCatalogue } from "../context/CatalogueContext";
import { DetailSlides } from "../components/DetailSlides";
import { Faq } from "../components/Faq";
import { Newsletter } from "../components/Newsletter";
import { ProductRail } from "../components/ProductRail";
import { Reveal } from "../components/Reveal";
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
  const best = products.filter((product) => product.bestseller && !product.featured && Number(product.stock) !== 0).slice(0, 6);
  const posts = articles.slice(0, 3);

  return (
    <>
      <Seo
        title="Seido Organics — Goodness grown naturally"
        description="Seido Organics is an organic food company beginning in Punjab. Explore a sample pantry of wheat, rice, spices, honey and dry fruits."
      />

      <section className="hero hero-editorial">
        <div className="hero-bg" ref={bgRef}>
          <img src="/images/hero-field.jpg" alt="A golden wheat field in low evening light" fetchPriority="high" width="1600" height="900" />
        </div>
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
            <Link className="btn" to="/shop">Shop now</Link>
          </div>
        </div>
        <a className="scroll-ind" href="#introduction">
          <span>Scroll</span>
          <i />
        </a>
      </section>

      <section className="intro" id="introduction">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">The house</p>
            <h2>Food for an ordinary kitchen.</h2>
          </Reveal>
          <div className="intro-grid">
            <Reveal variant="left">
              <p className="intro-lead">
                Seido Organics begins in Ferozepur, Punjab. The intention is natural food a household can keep, named for what it is.
              </p>
            </Reveal>
            <Reveal variant="right" delay={80}>
              <p>
                Wheat, rice, spices, honey and dry fruits. The packs and prices on this shop are samples until each one is confirmed. Marks that are still pending stay marked pending.
              </p>
              <Link className="text-link" to="/about">About the company</Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="categories" id="categories">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">The range</p>
            <h2>Shop by what you cook.</h2>
          </Reveal>
          <div className="cat-index">
            <div className="cat-list">
              {categories.map((category, index) => (
                <Link
                  key={category.slug}
                  to={`/shop/${category.slug}`}
                  className={index === active ? "cat-link is-on" : "cat-link"}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <span>0{index + 1}</span>
                  <span>
                    <strong>{category.name}</strong>
                    <em>{category.text}</em>
                  </span>
                  <img className="cat-thumb" src={category.image} alt="" />
                </Link>
              ))}
            </div>
            <div className="cat-stage" aria-hidden="true">
              <img key={categories[active].slug} src={categories[active].image} alt="" />
              <p>{categories[active].name}</p>
            </div>
          </div>
        </div>
      </section>

      <DetailSlides />

      <section className="featured">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Featured</p>
              <h2>A first selection.</h2>
            </div>
            <Link className="text-link" to="/shop">All foods</Link>
          </Reveal>
          {error ? <p className="form-error">{error}</p> : null}
          <ProductRail products={pantry} />
        </div>
      </section>

      <section className="featured best-shelf">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Best selling</p>
              <h2>Six foods at the front of the shelf.</h2>
              <p className="quiet">Chosen from the catalogue that is already on the shop. This is a shelf choice, not a sales figure.</p>
            </div>
            <Link className="text-link" to="/shop?view=bestsellers">View all products</Link>
          </Reveal>
          <ProductRail products={best} showcase />
        </div>
      </section>

      <Story />
      <WhySeido />

      <section className="philosophy-band" id="philosophy">
        <div className="wrap philosophy-grid">
          <Reveal>
            <p className="eyebrow on-dark">Our philosophy</p>
            <h2>Good food begins with good intentions.</h2>
          </Reveal>
          <Reveal delay={80}>
            <p>
              Organic food should be something a household can actually keep, not a special occasion. Fewer claims, clearer food, and a range that can grow past the first market.
            </p>
            <Link className="btn btn-line light" to="/about#philosophy">Read the philosophy</Link>
          </Reveal>
        </div>
      </section>

      <Testimonials />
      <Faq />

      <section className="journal-home" aria-labelledby="journal-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Journal</p>
              <h2 id="journal-title">Notes from the kitchen.</h2>
            </div>
            <Link className="text-link" to="/about#journal">On the about page</Link>
          </Reveal>
          <div className="magazine">
            {posts.map((article, index) => (
              <article className={index === 0 ? "magazine-lead" : "magazine-note"} key={article.slug}>
                <Link to={`/journal/${article.slug}`}>
                  <img src={article.image} alt={article.alt} loading="lazy" />
                  <div>
                    <p className="eyebrow">{article.kicker} · {article.minutes} min</p>
                    <h3>{article.title}</h3>
                    <p>{article.standfirst}</p>
                    <span className="text-link">Read more</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
