import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { articles } from "../data/journal";
import { useCatalogue } from "../context/CatalogueContext";
import { Faq } from "../components/Faq";
import { Newsletter } from "../components/Newsletter";
import { ProductRail } from "../components/ProductRail";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { DetailSlides } from "../components/DetailSlides";
import { TasteStrip } from "../components/TasteStrip";
import { Standards } from "../components/Standards";
import { Story } from "../components/Story";
import { Testimonials } from "../components/Testimonials";
import { WhySeido } from "../components/WhySeido";
import { PromiseMarks } from "../components/PromiseMarks";

export function Home() {
  const [active, setActive] = useState(0);
  const { products, error } = useCatalogue();
  const pantry = products.filter((product) => product.featured).slice(0, 6);
  const best = products.filter((product) => product.bestseller && !product.featured).slice(0, 6);
  const posts = [...articles.slice(0, 3), articles[articles.length - 1]];

  return (
    <>
      <Seo
        title="Seido Organics — Goodness grown naturally"
        description="Seido Organics is an organic food company beginning in Punjab. Explore a sample pantry of wheat, rice, spices, honey and dry fruits."
      />

      <section className="hero hero-editorial">
        <div className="hero-bg">
          <img src="/images/hero-field.jpg" alt="A golden wheat field in low evening light" fetchPriority="high" width="1600" height="900" />
        </div>
        <div className="hero-copy hero-card">
          <p className="eyebrow on-dark">
            Seido Organics · Punjab
          </p>
          <h1>
            <span className="line">Goodness Grown</span>
            <span className="line italic">Naturally.</span>
          </h1>
          <p className="hero-sub">Nourishment made for everyone.</p>
          <p className="hero-support">
            Wheat, rice, spices, honey and dry fruits for an everyday kitchen. The company begins in Punjab.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/shop">
              Explore our foods
            </Link>
            <Link className="btn btn-line light" to="/philosophy">
              Our philosophy
            </Link>
          </div>
        </div>
        <a className="scroll-ind" href="#introduction">
          <span>Scroll</span>
          <i />
        </a>
      </section>

      <section className="promise-strip" aria-label="What the pantry stands for">
        <PromiseMarks />
      </section>

      <TasteStrip />
      <DetailSlides />

      <section className="featured">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">The pantry</p>
              <h2>A first selection.</h2>
            </div>
            <Link className="text-link" to="/shop">
              All foods
            </Link>
          </Reveal>
          {error ? <p className="form-error">{error}</p> : null}
          <ProductRail products={pantry} />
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

      <section className="intro" id="introduction">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">The house</p>
            <h2>
              Not just food.
              <br />
              A better way of living.
            </h2>
          </Reveal>
          <div className="intro-grid">
            <Reveal variant="left">
              <p className="intro-lead">
                Seido Organics exists to bring natural, thoughtfully chosen food into ordinary kitchens — and, in time, into more of them than one country can hold.
              </p>
            </Reveal>
            <Reveal variant="right" delay={80}>
              <p>
                The mission is plain: organic food for every person. The work starts in India, from a registered address in Ferozepur, Punjab, with wheat, rice, spices, honey, dry fruits and the other staples a household actually uses.
              </p>
              <p>
                This website is the shop and the statement. The catalogue you can browse is sample content, clearly marked, until the real products, packs and prices are confirmed.
              </p>
              <Link className="text-link" to="/about">
                About the company
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="featured best-shelf">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Best selling</p>
              <h2>Another <em>six</em> from the shelf.</h2>
            </div>
            <Link className="text-link" to="/shop">
              All foods
            </Link>
          </Reveal>
          <ProductRail products={best} />
        </div>
      </section>

      <section className="philosophy-band">
        <div className="wrap philosophy-grid">
          <Reveal>
            <p className="eyebrow on-dark">Our philosophy</p>
            <h2>Good food begins with good intentions.</h2>
          </Reveal>
          <Reveal delay={80}>
            <p>
              Seido Organics wants organic food to be something a household can actually keep, not a special occasion. The intention is a calmer relationship with what people eat: fewer claims, clearer food, and a range that can grow past the first market.
            </p>
            <Link className="btn btn-line light" to="/philosophy">
              Read the philosophy
            </Link>
          </Reveal>
        </div>
      </section>

      <Story />

      <WhySeido />

      <section className="trust-band" aria-labelledby="trust-title">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">What sets this pantry apart</p>
            <h2 id="trust-title">A shop you can read before you trust it.</h2>
            <p className="trust-lede">
              The difference is on the card: the food, the pack, and the price. Marks that are still pending stay marked pending. The company can be reached in Ferozepur.
            </p>
          </Reveal>
          <PromiseMarks />
        </div>
      </section>

      <Standards />

      <section className="journal-home" aria-labelledby="blogs-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Blogs</p>
              <h2 id="blogs-title">Notes from the journal.</h2>
            </div>
            <Link className="text-link" to="/journal">
              All blogs
            </Link>
          </Reveal>
          <div className="blog-grid">
            {posts.map((article) => (
              <article className="blog-card" key={article.slug}>
                <Link to={`/journal/${article.slug}`}>
                  <img src={article.image} alt={article.alt} loading="lazy" />
                  <div>
                    <p className="eyebrow">
                      {article.kicker} · {article.minutes} min
                    </p>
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

      <Testimonials />
      <Faq />
      <Newsletter />
    </>
  );
}

