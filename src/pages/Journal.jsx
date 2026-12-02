import { Link } from "react-router-dom";
import { articles } from "../data/journal";
import { Mast } from "../components/Mast";
import { Seo } from "../components/Seo";

export function Journal() {
  return (
    <>
      <Seo
        title="Blogs · Seido Organics"
        description="Notes on grains, everyday cooking and how to read a food label."
      />
      <Mast
        tone="mast-about"
        eyebrow="Blogs"
        title="Notes from the pantry."
        lede="Short articles on storing grain, cooking a plain meal, and reading a label. Nothing here is a health claim."
        image="/images/honeycomb.jpg"
        alt="Golden honey dripping from a wooden dipper into an open jar"
      />
      <section className="blogs-page">
        <div className="wrap">
          <div className="blogs-grid">
            {articles.map((article) => (
              <article className="blog-card" key={article.slug}>
                <Link to={`/journal/${article.slug}`}>
                  <img src={article.image} alt={article.alt} width="800" height="560" loading="lazy" />
                  <div>
                    <p className="eyebrow">
                      {article.kicker} · {article.minutes} min
                    </p>
                    <h3>{article.title}</h3>
                    <p>{article.standfirst}</p>
                    <span className="text-link">Read the article</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
