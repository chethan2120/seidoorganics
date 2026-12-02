import { useEffect, useRef, useState } from "react";
import { storySteps } from "../data/site";

export function Story({ titleId = "field-title" }) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 700px), (max-height: 520px)");
    const sync = () => setStacked(motion.matches || narrow.matches);
    sync();
    motion.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (stacked) return undefined;
    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const passed = Math.min(Math.max(-rect.top, 0), total);
      const next = Math.round((passed / total) * (storySteps.length - 1));
      setIndex(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stacked]);

  if (stacked) {
    return (
      <section className="field-stack" aria-labelledby={titleId}>
        <div className="wrap">
          <p className="eyebrow">From the field</p>
          <h2 id={titleId}>Nature, then the kitchen.</h2>
        </div>
        {storySteps.map((step, i) => (
          <article key={step.id} className={i % 2 ? "field-stage is-flip" : "field-stage"}>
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

  const step = storySteps[index];
  const flipped = index % 2 === 1;

  return (
    <section className="field-scroll" ref={trackRef} aria-labelledby={titleId}>
      <div className={flipped ? "field-pin is-flip" : "field-pin"}>
        <div className="field-visual">
          {storySteps.map((item, i) => (
            <img key={item.id} className={i === index ? "is-on" : ""} src={item.image} alt={i === index ? item.alt : ""} />
          ))}
        </div>
        <div className="field-copy">
          <p className="eyebrow">From the field</p>
          <h2 id={titleId}>Nature, then the kitchen.</h2>
          <div className="field-steps">
            {storySteps.map((item, i) => (
              <div key={item.id} className={i === index ? "field-text is-on" : "field-text"} aria-hidden={i !== index}>
                <p className="eyebrow">{item.kicker}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {step.kicker}. {step.title}
      </p>
    </section>
  );
}
