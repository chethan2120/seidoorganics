import { Link } from "react-router-dom";
import { useBusiness } from "../context/SettingsContext";
import { Mast } from "../components/Mast";
import { Seo } from "../components/Seo";

export function About() {
  const brand = useBusiness();
  const facts = [
    {
      label: "The company",
      text: "Seido Organics is an organic food company being built for ordinary kitchens. It begins in Punjab and is meant, in time, to travel further than one market.",
    },
    {
      label: "The pantry",
      text: "Wheat flour, rice, spices, honey, jaggery and dry fruits. The packs and prices on the shop are samples until each one is confirmed.",
    },
    {
      label: "The place",
      text: brand.addressLines.join(", "),
    },
  ];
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
      <section className="about-page">
        <div className="wrap">
          <div className="about-frame">
            <div className="about-copy">
              <p className="eyebrow">Our story</p>
              <h2>Food for an ordinary kitchen.</h2>
              <p className="about-lead">{brand.mission}</p>
              <p>
                There is no invented founding year on this page, and no list of farms presented as ours. What is real today is the intention, the address, and the people you can call.
              </p>
              <p>
                The work starts with staples a household already cooks: atta for the week, rice for the pot, spices for the pan, honey and jaggery for the table.
              </p>
              <div className="about-actions">
                <Link className="btn" to="/shop">
                  Browse the pantry
                </Link>
                <Link className="text-link" to="/contact">
                  Contact the desk
                </Link>
              </div>
            </div>
            <figure>
              <img src="/images/bread-flour.jpg" alt="Loaves of bread and wheat ears on a floured wooden table" width="900" height="1100" />
              <figcaption>The aim ends at an ordinary table.</figcaption>
            </figure>
          </div>

          <div className="about-facts">
            {facts.map((fact) => (
              <article key={fact.label}>
                <p className="eyebrow">{fact.label}</p>
                <p>{fact.text}</p>
              </article>
            ))}
          </div>

          <div className="about-reach">
            <div>
              <p className="eyebrow">Speak with us</p>
              <h2>The people on the phone.</h2>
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
        </div>
      </section>
    </>
  );
}
