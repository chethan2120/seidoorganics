import { useState } from "react";
import { values } from "../data/site";

const images = [
  { image: "/images/honeycomb.jpg", alt: "Golden honey dripping from a wooden dipper into an open jar" },
  { image: "/images/spices-bowls.jpg", alt: "Ground spices and whole seeds arranged on spoons" },
  { image: "/images/jaggery.jpg", alt: "Blocks of jaggery on a small plate" },
  { image: "/images/moong.jpg", alt: "Green mung beans scattered on a pale surface" },
];

export function WhySeido() {
  const [active, setActive] = useState(0);
  const value = values[active];
  const photo = images[active];

  return (
    <section className="why-panel" aria-labelledby="why-title">
      <div className="wrap why-panel-grid">
        <div className="why-controls">
          <p className="eyebrow">Why Seido</p>
          <h2 id="why-title">Four intentions, nothing invented.</h2>
          <div className="why-switch" role="tablist" aria-label="Why Seido">
            {values.map((item, index) => (
              <button
                key={item.n}
                type="button"
                role="tab"
                id={`why-tab-${item.n}`}
                aria-selected={index === active}
                aria-controls="why-panel"
                className={index === active ? "is-on" : undefined}
                onClick={() => setActive(index)}
              >
                <span>{item.n}</span>
                {item.title}
              </button>
            ))}
          </div>
        </div>
        <article className="why-stage" id="why-panel" role="tabpanel" aria-labelledby={`why-tab-${value.n}`}>
          <img src={photo.image} alt={photo.alt} width="800" height="640" />
          <div>
            <p className="eyebrow">{value.n}</p>
            <h3>{value.title}</h3>
            <p>{value.text}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
