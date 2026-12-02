import { Link } from "react-router-dom";
import { articles } from "../data/journal";
import { values } from "../data/site";
import { useBusiness } from "../context/SettingsContext";
import { Mast } from "../components/Mast";
import { Seo } from "../components/Seo";
import { Standards } from "../components/Standards";
import { Story } from "../components/Story";
import { WhySeido } from "../components/WhySeido";

export function About() {
  const brand = useBusiness();
  const posts = articles.slice(0, 3);

  return (
    <>
      <Seo
        title="About Us · Seido Organics"
        description="Seido Organics is an organic food company based in Ferozepur, Punjab, with a mission to take organic food further than one market."
      />
      <Mast
        tone="mast-about"
        eyebrow="About us"
        title="A company for the everyday table."
        lede="Natural food, named for what it is, from a real address in Ferozepur."
        image="/images/aerial-farm.jpg"
        alt="Young crop rows rising from dark soil in warm light"
      />

      <section className="about-page" id="story">
        <div className="wrap about-story">
          <p className="eyebrow">Our story</p>
          <h2>Built for ordinary kitchens.</h2>
          <div className="about-prose">
            <p>
              Seido Organics is an organic food company being built in Punjab. The purpose is simple: food a household already cooks with, kept close to what it is.
            </p>
            <p>
              The mission is organic food for every person. The work starts in India, from a registered address in Ferozepur, with wheat, rice, spices, honey, dry fruits and the other staples a kitchen uses.
            </p>
            <p>
              The vision is wider than one market. Specific farms, certificates and shipping rules are published only when they can be confirmed. Until then, the shop says so.
            </p>
          </div>
        </div>
      </section>

      <section className="philosophy-essay" id="philosophy">
        <div className="wrap philosophy-split">
          <figure>
            <img src="/images/flour-wheat.jpg" alt="A close view of whole wheat berries" />
          </figure>
          <div>
            <p className="eyebrow">Our philosophy</p>
            <h2>Natural food, said plainly.</h2>
            <ol className="value-list">
              {values.map((value) => (
                <li key={value.n}>
                  <span>{value.n}</span>
                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Story titleId="field-title-about" />
      <WhySeido titleId="why-title-about" />
      <Standards />

      <section className="journal-home" id="journal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Journal</p>
              <h2>Notes on food and the kitchen.</h2>
            </div>
          </div>
          <p className="quiet">These are sample notes for the journal. They are not scientific reports, and they are not claims about Seido’s packs.</p>
          <div className="blog-grid">
            {posts.map((article) => (
              <article className="blog-card" key={article.slug}>
                <Link to={`/journal/${article.slug}`}>
                  <img src={article.image} alt={article.alt} loading="lazy" />
                  <div>
                    <p className="eyebrow">{article.kicker}</p>
                    <h3>{article.title}</h3>
                    <p>{article.standfirst}</p>
                    <span className="text-link">Read more</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
          <div className="about-actions">
            <Link className="btn" to="/shop">Browse the pantry</Link>
            <Link className="text-link" to="/contact">Contact the desk</Link>
          </div>
        </div>
      </section>

      <section className="about-page">
        <div className="wrap about-reach">
          <div>
            <p className="eyebrow">Speak with us</p>
            <h2>The people on the phone.</h2>
            <p>{brand.addressLines.join(", ")}</p>
          </div>
          <ul>
            {brand.phones.map((phone) => (
              <li key={phone.tel}>
                <span>{phone.name}</span>
                <a href={`tel:${phone.tel}`}>{phone.display}</a>
              </li>
            ))}
            {brand.emails.map((email) => (
              <li key={email}>
                <span>Email</span>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
