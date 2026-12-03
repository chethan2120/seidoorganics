import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storySteps } from "../data/site";

gsap.registerPlugin(ScrollTrigger);

function stageName(kicker) {
  return kicker.replace(/^\d+\s—\s/, "");
}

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
    const track = trackRef.current;
    if (!track) return undefined;
    const ctx = gsap.context(() => {
      const images = gsap.utils.toArray(".field-visual img", track);
      gsap.fromTo(
        images,
        { y: -10 },
        {
          y: 10,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        },
      );
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const next = Math.round(self.progress * (storySteps.length - 1));
          setIndex((current) => (current === next ? current : next));
        },
      });
    }, track);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    track.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", refresh, { once: true });
    });
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [stacked]);

  function go(nextIndex) {
    if (stacked) {
      document.getElementById(`field-stage-${nextIndex}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = track.getBoundingClientRect().top + window.scrollY;
    const total = Math.max(0, track.offsetHeight - window.innerHeight);
    const top = start + (total * nextIndex) / (storySteps.length - 1);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }

  if (stacked) {
    return (
      <section className="field-stack" aria-labelledby={titleId}>
        <div className="wrap">
          <p className="eyebrow">From the field</p>
          <h2 id={titleId}>Nature, then the kitchen.</h2>
        </div>
        {storySteps.map((step, i) => (
          <article id={`field-stage-${i}`} key={step.id} className="field-stage">
            <figure>
              <img src={step.image} alt={step.alt} />
            </figure>
            <div>
              <p className="eyebrow">{step.kicker}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {i < storySteps.length - 1 ? (
                <a className="field-forward" href={`#field-stage-${i + 1}`}>
                  Next
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    );
  }

  const step = storySteps[index];

  return (
    <section className="field-scroll" ref={trackRef} aria-labelledby={titleId}>
      <div className="field-pin">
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
          <div className="field-rail">
            <ol aria-label="From the field stages">
              {storySteps.map((item, i) => (
                <li key={item.id}>
                  <button type="button" className={i === index ? "is-on" : ""} aria-current={i === index ? "step" : undefined} onClick={() => go(i)}>
                    {stageName(item.kicker)}
                  </button>
                  {i < storySteps.length - 1 ? <i aria-hidden="true">→</i> : null}
                </li>
              ))}
            </ol>
            <button type="button" className="field-forward" aria-label="Next stage" disabled={index >= storySteps.length - 1} onClick={() => go(index + 1)}>
              <svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="M8 6l12 10L8 26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {step.kicker}. {step.title}
      </p>
    </section>
  );
}
