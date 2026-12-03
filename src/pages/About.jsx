import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { articles } from "../data/journal";
import { storySteps } from "../data/site";
import { useBusiness } from "../context/SettingsContext";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { Story } from "../components/Story";
import { SoftImage } from "../components/useSoftParallax";

function PackCollage({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 700px)");
    if (reduce.matches) return undefined;
    node.classList.add("is-armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.classList.add("is-open");
        observer.disconnect();
      },
      { threshold: phone.matches ? 0.12 : 0.28 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pack-collage" ref={ref}>
      {children}
    </div>
  );
}

export function About() {
  const brand = useBusiness();
  const posts = articles.slice(0, 3);

  return (
    <>
      <Seo
        title="About Us · Seido Organics"
        description="Seido Organics is an organic food company based in Ferozepur, Punjab, with a mission to take organic food further than one market."
      />
      <header className="curve-hero">
        <SoftImage amount={10} src="/images/look/about-field.jpg" alt="Green crop rows in warm morning light" />
        <div className="curve-copy">
          <p className="eyebrow on-dark hero-rise">About us</p>
          <h1 className="hero-rise delay-1">Our story.</h1>
          <p className="hero-rise delay-2">Bringing the goodness of nature closer to your home.</p>
          <a className="btn btn-cream hero-rise delay-3" href="#story">Learn more</a>
        </div>
      </header>

      <section className="about-page" id="story">
        <div className="wrap story-split">
          <figure>
            <img src="/images/spices.jpg" alt="Whole and ground spices arranged on a pale wooden table" />
          </figure>
          <Reveal>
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

      <section className="about-philo" id="philosophy">
        <div className="about-philo-grid">
          <Reveal>
            <p className="eyebrow">Our philosophy</p>
            <h2>Natural food, said plainly.</h2>
            <p>
              A named food, a clear pack, and an honest price. Organic food should be something a household can keep, not a claim that has not been checked.
            </p>
            <Link className="btn" to="/philosophy">Discover more</Link>
          </Reveal>
          <figure>
            <SoftImage amount={12} src="/images/studio/pack-table.jpg" alt="Paper bags, a jar of honey and almonds arranged on a wooden table" />
          </figure>
        </div>
      </section>

      <section className="pack-essay" id="packaging">
        <div className="wrap">
          <p className="eyebrow">Our packaging</p>
          <h2>How a Seido pack could sit on the table.</h2>
          <p className="quiet">
            Studio studies of paper bags, pouches and a glass jar. They are not the packs on sale, and they do not carry a confirmed design. The mark on them is the real Seido logo, placed here for the photograph.
          </p>
          <PackCollage>
            <figure className="pack-wide pack-shot">
              <img src="/images/studio/pack-table.jpg" alt="Blank paper bags, a honey jar and almonds arranged on a wooden table" />
            </figure>
            <figure className="pack-shot pack-flour">
              <img src="/images/studio/pack-flour.jpg" alt="A blank kraft bag beside wheat flour and wheat ears" />
              <img className="pack-mark" src="/brand/logo-dark.png" alt="" />
            </figure>
            <figure className="pack-shot pack-rice">
              <img src="/images/studio/pack-rice.jpg" alt="A blank cloth rice sack beside a bowl of rice" />
              <img className="pack-mark" src="/brand/logo-dark.png" alt="" />
            </figure>
            <figure className="pack-shot">
              <img src="/images/studio/pack-spices.jpg" alt="Three blank spice pouches with turmeric, cumin, cinnamon and pepper" />
            </figure>
            <figure className="pack-shot pack-jar">
              <img src="/images/studio/pack-honey.jpg" alt="A glass jar of honey with a blank label and a wooden dipper" />
              <img className="pack-mark" src="/brand/logo-dark.png" alt="" />
            </figure>
            <figure className="pack-shot pack-nuts">
              <img src="/images/studio/pack-nuts.jpg" alt="A blank pouch of almonds and cashews on a wooden board" />
              <img className="pack-mark" src="/brand/logo-dark.png" alt="" />
            </figure>
          </PackCollage>
        </div>
      </section>

      <section className="field-circles" aria-labelledby="field-title-about">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">From the field</p>
            <h2 id="field-title-about">A journey from nature to your kitchen.</h2>
          </Reveal>
          <div className="field-track">
            {storySteps.map((step, index) => (
              <Reveal className="field-step" key={step.id} delay={Math.min(index, 3) * 100}>
                <figure>
                  <img src={step.image} alt={step.alt} />
                  <strong>{step.kicker.replace(/^\d+\s—\s/, "")}</strong>
                </figure>
                {index < storySteps.length - 1 ? (
                  <span className="field-arrow" aria-hidden="true">
                    <svg viewBox="0 0 32 32" width="28" height="28"><path d="M8 6l12 10L8 26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                ) : null}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Story titleId="field-title-scroll" />

      <section className="journal-home" id="journal">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Journal</p>
              <h2>Notes on grains, the field and the kitchen.</h2>
            </div>
          </Reveal>
          <p className="quiet">Sample notes for the journal. They are kitchen writing, not scientific reports, and they are not claims about Seido’s packs.</p>
          <div className="journal-editorial">
            {posts[0] ? (
              <article className="journal-lead">
                <Link to={`/journal/${posts[0].slug}`}>
                  <img src={posts[0].image} alt={posts[0].alt} loading="lazy" />
                  <div>
                    <p className="eyebrow">{posts[0].kicker} · {posts[0].minutes} min</p>
                    <h3>{posts[0].title}</h3>
                    <p>{posts[0].standfirst}</p>
                    <span className="text-link">Read more</span>
                  </div>
                </Link>
              </article>
            ) : null}
            <div className="journal-rail">
              {posts.slice(1).map((article) => (
                <article key={article.slug}>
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

      <section className="speak" aria-labelledby="about-people">
        <div className="wrap">
          <p className="eyebrow">Speak with us</p>
          <h2 id="about-people">The people on the phone.</h2>
          <div className="speak-grid">
            <article className="speak-card">
              <span>Visit</span>
              <strong>The desk</strong>
              <p>{brand.addressLines.join(", ")}</p>
            </article>
            {brand.phones.map((phone) => {
              const parts = phone.name.toLowerCase().split(/\s+/);
              const mail = brand.emails.find((email) => parts.some((part) => part.length > 3 && email.toLowerCase().includes(part)));
              return (
                <article className="speak-card" key={phone.tel}>
                  <span>Telephone</span>
                  <strong>{phone.name}</strong>
                  <a href={`tel:${phone.tel}`}>{phone.display}</a>
                  {mail ? <a href={`mailto:${mail}`}>{mail}</a> : null}
                </article>
              );
            })}
            {brand.emails
              .filter((email) => !brand.phones.some((phone) => phone.name.toLowerCase().split(/\s+/).some((part) => part.length > 3 && email.toLowerCase().includes(part))))
              .map((email) => (
                <article className="speak-card" key={email}>
                  <span>Email</span>
                  <strong>Write to the desk</strong>
                  <a href={`mailto:${email}`}>{email}</a>
                </article>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
