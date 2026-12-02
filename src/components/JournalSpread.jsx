import { Link } from "react-router-dom";
import { articles } from "../data/journal";
import { Reveal } from "./Reveal";

export function JournalSpread({ heading = "Notes on grains, cooking and careful labels." }) {
  const [feature, ...rest] = articles;

  return (
    <section className="journal-spread" aria-labelledby="journal-spread-title">
      <div className="wrap">
        <Reveal>
          <div className="journal-spread-head">
            <div>
              <p className="eyebrow">Journal</p>
              <h2 id="journal-spread-title">{heading}</h2>
            </div>
            <p>
              Sample writing for the pantry. Each note stays inside what a kitchen can actually say. Nothing here is a health claim or a scientific finding.
            </p>
          </div>
        </Reveal>
        {feature ? (
          <Reveal>
            <article className="journal-feature">
              <Link to={`/journal/${feature.slug}`}>
                <img src={feature.image} alt={feature.alt} width="1200" height="800" loading="lazy" />
                <div>
                  <p className="eyebrow">
                    {feature.kicker} · {feature.minutes} min
                  </p>
                  <h3>{feature.title}</h3>
                  <p>{feature.standfirst}</p>
                  <span className="text-link">Read more</span>
                </div>
              </Link>
            </article>
          </Reveal>
        ) : null}
        <div className="journal-spread-grid">
          {rest.map((article, index) => (
            <Reveal key={article.slug} delay={index * 40}>
              <article className="journal-tease">
                <Link to={`/journal/${article.slug}`}>
                  <img src={article.image} alt={article.alt} width="800" height="600" loading="lazy" />
                  <p className="eyebrow">
                    {article.kicker} · {article.minutes} min
                  </p>
                  <h3>{article.title}</h3>
                  <p>{article.standfirst}</p>
                  <span className="text-link">Read more</span>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
