import { useState } from "react";
import { Link } from "react-router-dom";
import { storySteps } from "../data/site";

const names = ["Nature", "Harvest", "Selection", "Your Kitchen"];

export function FieldJourney() {
  const [index, setIndex] = useState(0);
  const step = storySteps[index];

  return (
    <section className="field-band" aria-labelledby="field-home-title">
      <div className="field-band-photo">
        {storySteps.map((item, i) => (
          <img key={item.id} className={i === index ? "is-on" : ""} src={item.image} alt={i === index ? item.alt : ""} />
        ))}
        <div className="field-band-copy">
          <p className="eyebrow on-dark">From the field</p>
          <h2 id="field-home-title">Nature to Your Table</h2>
          <p>We source the best, so you can enjoy the purest and most natural ingredients, straight from nature.</p>
          {step ? (
            <div className="field-band-detail" key={step.id}>
              <strong>{names[index]}</strong>
              <span>{step.text}</span>
            </div>
          ) : null}
          <Link className="btn btn-cream" to="/about#field-title-about">Explore the Journey →</Link>
        </div>
      </div>
      <div className="field-band-journey" role="tablist" aria-label="From the field">
        {storySteps.map((item, i) => (
          <div className="journey-slot" key={item.id}>
            <button
              type="button"
              role="tab"
              aria-selected={i === index}
              className={i === index ? "journey-step is-on" : "journey-step"}
              onClick={() => setIndex(i)}
            >
              <img src={item.image} alt="" />
              <strong>{names[i]}</strong>
            </button>
            {i < storySteps.length - 1 ? <span className="journey-arrow" aria-hidden="true">→</span> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
