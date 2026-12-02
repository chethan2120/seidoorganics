import { storySteps } from "../data/site";

export function Story({ titleId = "field-title" }) {
  return (
    <section className="field-stack" aria-labelledby={titleId}>
      <div className="wrap">
        <p className="eyebrow">From the field</p>
        <h2 id={titleId}>Nature, then the kitchen.</h2>
      </div>
      {storySteps.map((step, index) => (
        <article key={step.id} className={index % 2 ? "field-stage is-flip" : "field-stage"}>
          <figure>
            <img src={step.image} alt={step.alt} />
          </figure>
          <div>
            <p className="eyebrow">{step.kicker}</p>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
