import { Link } from "react-router-dom";
import { articles } from "../data/journal";
import { values } from "../data/site";
import { useBusiness } from "../context/SettingsContext";
import { Mast } from "../components/Mast";
import { Reveal } from "../components/Reveal";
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
        title="Grown for the everyday table."
        lede="A food company beginning in Ferozepur, with a wish to make organic food something a household can keep."
        image="/images/aerial-farm.jpg"
        alt="Young crop rows rising from dark soil in warm light"
      />

      <section className="about-page" id="story">
        <div className="wrap story-split">
          <Reveal variant="left">
            <figure>
              <img src="/images/spices.jpg" alt="Whole and ground spices arranged on a pale wooden table" />
            </figure>
          </Reveal>
          <Reveal variant="right">
            <p className="eyebrow">Our story</p>
            <h2>Built so organic food can travel further than one kitchen.</h2>
            <div className="about-prose">
              <p>
                Seido Organics exists because everyday food should stay close to what it is. Flour for the week, rice for the pot, spices for the pan, honey and dry fruit for the tin.
              </p>
              <p>
                The vision is access. Organic food for every person, starting in India from a registered address in Ferozepur, and meant, in time, to reach kitchens beyond this first market.
              </p>
              <p>
                Specific farms, certificates and shipping rules are published only when they can be confirmed. Until then, the shop says so.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="philosophy-essay" id="philosophy">
        <div className="wrap philosophy-split">
          <Reveal variant="left">
            <figure>
              <img src="/images/flour-wheat.jpg" alt="A close view of whole wheat berries" />
              <figcaption>Wheat, kept as grain before it is milled.</figcaption>
            </figure>
          </Reveal>
          <Reveal variant="right">
            <p className="eyebrow">Our philosophy</p>
            <h2>Natural food, said plainly.</h2>
            <p>
              Quality here means a named food, a clear pack, and an honest price. It does not mean a claim that has not been checked.
            </p>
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
          </Reveal>
        </div>
      </section>

      <Story titleId="field-title-about" />
      <WhySeido titleId="why-title-about" />
      <Standards />

      <section className="journal-home" id="journal">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Journal</p>
              <h2>Notes on grains, the field and the kitchen.</h2>
            </div>
          </Reveal>
          <p className="quiet">Sample notes for the journal. They are kitchen writing, not scientific reports, and they are not claims about Seido’s packs.</p>
          <div className="magazine">
            {posts.map((article, index) => (
              <article className={index === 0 ? "magazine-lead" : "magazine-note"} key={article.slug}>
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

      <section className="close-band" aria-labelledby="close-title">
        <img src="/images/bread-flour.jpg" alt="Loaves of bread and wheat ears on a floured wooden table" />
        <div className="close-copy">
          <p className="eyebrow on-dark">Seido Organics</p>
          <h2 id="close-title">From the field, to a kitchen that already knows what to cook.</h2>
          <Link className="btn btn-cream" to="/shop">Shop the pantry</Link>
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
