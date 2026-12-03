import { Link } from "react-router-dom";
import { values } from "../data/site";
import { Mast } from "../components/Mast";
import { PromiseMarks } from "../components/PromiseMarks";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";

const photos = [
  { image: "/images/hero-field.jpg", alt: "A golden wheat field in low evening light" },
  { image: "/images/spices.jpg", alt: "Whole and ground spices arranged on a pale wooden table" },
  { image: "/images/bread-flour.jpg", alt: "Loaves of bread and wheat ears on a floured wooden table" },
  { image: "/images/rice-bowl.jpg", alt: "A close view of raw rice grains" },
];

export function Philosophy() {
  return (
    <>
      <Seo
        title="Why Us · Seido Organics"
        description="Why Seido Organics: natural food, a careful first range, everyday cooking, and a wish to reach past one market."
      />
      <Mast
        tone="mast-why"
        eyebrow="Why us"
        title="Good food begins with good intentions."
        lede="Four reasons the company exists. Each one stays inside what Seido can actually say."
        image="/images/spices.jpg"
        alt="Whole and ground spices arranged on a pale wooden table"
      />
      <section className="why-page">
        <div className="wrap">
          <header className="why-page-head">
            <p>
              Seido Organics wants organic food to be something a household can keep. The range starts in India, from Village Mehma in Ferozepur, with wheat, rice, spices, honey, jaggery and dry fruits.
            </p>
            <div className="why-page-actions">
              <Link className="btn" to="/shop">
                Browse the pantry <i aria-hidden="true">→</i>
              </Link>
              <Link className="text-link" to="/about">
                About the company
              </Link>
            </div>
          </header>
          <div className="why-page-grid">
            {values.map((value, index) => (
              <Reveal as="article" key={value.n} delay={Math.min(index, 3) * 100}>
                <img src={photos[index].image} alt={photos[index].alt} width="800" height="560" loading="lazy" />
                <div>
                  <p className="eyebrow">{value.n}</p>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="why-page-marks">
            <PromiseMarks />
          </div>
        </div>
      </section>
    </>
  );
}
