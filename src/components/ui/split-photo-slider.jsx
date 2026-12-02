import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function wrap(i, n) {
  return n > 0 ? ((i % n) + n) % n : 0;
}

export function directionFor(from, to, n) {
  const d = wrap(to - from, n);
  return d === 0 || d <= n / 2 ? 1 : -1;
}

export function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}

export function spans(n, loop) {
  return Math.max(0, loop ? n : n - 1);
}

export function stepAt(progress, steps) {
  return Math.round(Math.min(1, Math.max(0, progress)) * steps);
}

export function scrollFor(s, steps, start, end) {
  return steps > 0 ? start + (s / steps) * (end - start) : start;
}

const CSS = `
.sps-track{position:relative;width:100%}
.sps-root{position:sticky;top:76px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);color:#1c241f;background:#f3ebdd;font-family:Outfit,"Avenir Next","Segoe UI",sans-serif;outline:none;border:1px solid rgba(37,76,55,.18)}
.sps-root:focus-visible{box-shadow:inset 0 0 0 2px var(--sps-accent)}
.sps-media{position:relative;overflow:hidden;min-width:0;background:#e7dccb}
.sps-shot{position:absolute;inset:0;overflow:hidden;visibility:hidden}
.sps-shot[data-on]{visibility:visible;z-index:1}
.sps-img{position:absolute;inset:0}
.sps-img>img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 42%}
.sps-dots{position:absolute;z-index:4;left:25%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;gap:14px;margin:0;padding:0;list-style:none}
.sps-dot{display:block;width:36px;height:36px;padding:0;border:0;border-radius:50%;overflow:hidden;cursor:pointer;background:none;box-shadow:0 0 0 0 #f3ebdd,0 2px 6px rgba(0,0,0,.18);transition:box-shadow .45s ease}
.sps-dot>img{display:block;width:100%;height:100%;object-fit:cover}
.sps-dot[aria-current=true]{box-shadow:0 0 0 2px #f3ebdd,0 2px 8px rgba(0,0,0,.22)}
.sps-dot:focus-visible{outline:2px solid var(--sps-accent);outline-offset:3px}
.sps-panel{position:relative;display:flex;align-items:center;min-width:0;padding:1.4rem 1.5rem 4.6rem 7%}
.sps-copy{display:grid;width:100%;min-width:0;max-width:28em}
.sps-block{grid-area:1/1;visibility:hidden}
.sps-block[data-on]{visibility:visible}
.sps-count{position:relative;width:2.6em;height:2.5em;font-size:13px;margin-bottom:1.2em;color:#1c241f}
.sps-now,.sps-all{position:absolute;line-height:1}
.sps-now{left:0;top:0}
.sps-all{right:0;bottom:0}
.sps-count>i{position:absolute;left:.35em;top:50%;width:2.2em;height:1px;background:var(--sps-accent);transform:rotate(-48deg)}
.sps-kicker{margin:0 0 .6em;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;color:#d97932}
.sps-title{margin:0 0 .45em;max-width:12em;font-family:var(--sps-font);font-weight:600;font-size:clamp(1.55rem,2.2vw,2.35rem);line-height:1.08;letter-spacing:-.03em;overflow-wrap:anywhere}
.sps-desc{margin:0;max-width:34em;font-size:clamp(15px,1vw,17px);line-height:1.55;color:#5c675f}
.sps-arrows{position:absolute;right:1.1rem;bottom:1rem;display:flex;flex-direction:column;gap:8px}
.sps-arrow{display:block;padding:4px;border:0;background:none;cursor:pointer;color:#1c241f;opacity:.6}
.sps-arrow:hover,.sps-arrow:focus-visible{opacity:1}
.sps-arrow svg{display:block;width:12px;height:34px}
.sps-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sps-root.is-compact{position:relative;top:auto;height:auto;min-height:0;grid-template-columns:minmax(0,1fr);grid-template-rows:42vh auto}
@media (max-width:700px),(max-height:640px){
  .sps-root{position:relative;top:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:42vh auto}
  .sps-dots{left:50%;top:auto;bottom:calc(100% - 42vh + 14px);flex-direction:row;gap:12px;transform:translate(-50%,0)}
  .sps-dot{width:28px;height:28px}
  .sps-panel{align-items:flex-start;padding:1.3rem 1.1rem 1.1rem}
  .sps-title{font-size:clamp(1.55rem,6vw,2rem)}
  .sps-arrows{position:static;flex-direction:row;gap:14px;margin-top:1rem}
}
@media (prefers-reduced-motion:reduce){.sps-dot,.sps-arrow{transition:none}}
`;

function Arrow({ up }) {
  return (
    <svg viewBox="0 0 12 38" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      {up ? <path d="M6 37V1M1.5 5.5 6 1l4.5 4.5" /> : <path d="M6 1v36M1.5 32.5 6 37l4.5-4.5" />}
    </svg>
  );
}

export default function SplitPhotoSlider({
  slides,
  accent = "#d97932",
  titleFont = '"Syne", "Outfit", sans-serif',
  scrollPerSlide = 0.62,
  loop = false,
  height = "calc(100svh - 76px)",
  label = "Why Seido",
}) {
  const n = slides.length;
  const steps = spans(n, loop);
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [compact, setCompact] = useState(false);
  const trackRef = useRef(null);
  const shots = useRef([]);
  const blocks = useRef([]);
  const tl = useRef(null);
  const st = useRef(null);
  const current = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => {
      reduced.current = mq.matches;
      setReducedMotion(mq.matches);
    };
    on();
    const narrow = window.matchMedia("(max-width: 700px), (max-height: 640px)");
    const onNarrow = () => setCompact(narrow.matches);
    onNarrow();
    mq.addEventListener("change", on);
    narrow.addEventListener("change", onNarrow);
    return () => {
      mq.removeEventListener("change", on);
      narrow.removeEventListener("change", onNarrow);
      tl.current?.kill();
    };
  }, []);

  const go = useCallback(
    (target, dir) => {
      const from = current.current;
      const to = wrap(target, n);
      if (to === from || n < 2) return;
      const d = dir ?? directionFor(from, to, n);
      tl.current?.progress(1).kill();
      current.current = to;
      setIndex(to);

      const oldShot = shots.current[from];
      const newShot = shots.current[to];
      const oldBlock = blocks.current[from];
      const newBlock = blocks.current[to];
      if (!oldShot || !newShot || !oldBlock || !newBlock) return;
      const oldImg = oldShot.firstElementChild;
      const newImg = newShot.firstElementChild;
      const oldLines = oldBlock.querySelectorAll("[data-sps-l]");
      const newLines = newBlock.querySelectorAll("[data-sps-l]");

      gsap.set([oldShot, newShot, oldBlock, newBlock], { visibility: "visible" });
      gsap.set(oldShot, { zIndex: 1 });
      gsap.set(newShot, { zIndex: 2 });
      const done = () => {
        gsap.set([oldShot, newShot, oldBlock, newBlock], { clearProps: "visibility,zIndex" });
        gsap.set([oldShot, oldImg, newShot, newImg], { clearProps: "transform" });
        gsap.set([oldLines, newLines], { clearProps: "transform,opacity" });
      };

      if (reduced.current) {
        const t = gsap.timeline({ onComplete: done });
        t.fromTo(newShot, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none", clearProps: "opacity" });
        t.fromTo(newLines, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 0);
        t.set(oldLines, { opacity: 0 }, 0);
        tl.current = t;
        return;
      }

      const t = gsap.timeline({ onComplete: done });
      t.to(oldLines, { y: -28 * d, opacity: 0, duration: 0.4, ease: "power2.in", stagger: 0.04 }, 0);
      t.fromTo(newLines, { y: 32 * d, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "power3.out", stagger: 0.06 }, 0.28);
      t.fromTo(newShot, { xPercent: -100 * d }, { xPercent: 0, duration: 0.9, ease: "power3.inOut" }, 0.16);
      t.fromTo(oldShot, { xPercent: 0 }, { xPercent: 18 * d, duration: 0.9, ease: "power3.inOut" }, 0.16);
      tl.current = t;
    },
    [n]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || n < 2 || compact) return;
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top 76px",
      end: "bottom bottom",
      snap: reducedMotion
        ? undefined
        : { snapTo: 1 / steps, duration: { min: 0.25, max: 0.6 }, delay: 0.05, ease: "power2.inOut" },
      onUpdate: (self) => {
        const i = wrap(stepAt(self.progress, steps), n);
        if (i !== current.current) go(i, self.direction > 0 ? 1 : -1);
      },
    });
    const first = wrap(stepAt(trigger.progress, steps), n);
    current.current = first;
    setIndex(first);
    st.current = trigger;
    return () => {
      trigger.kill();
      st.current = null;
    };
  }, [n, steps, reducedMotion, go, compact]);

  const jump = (to, dir) => {
    const i = wrap(to, n);
    go(i, dir);
    const s = st.current;
    if (s && s.isActive) window.scrollTo({ top: scrollFor(i, steps, s.start, s.end), behavior: "auto" });
  };

  const onKey = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") jump(current.current + 1, 1);
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") jump(current.current - 1, -1);
    else return;
    event.preventDefault();
  };

  if (n === 0) return null;

  return (
    <div ref={trackRef} className="sps-track" style={{ height: compact ? "auto" : `calc(${height} * ${1 + steps * scrollPerSlide})` }}>
      <section
        className={compact ? "sps-root is-compact" : "sps-root"}
        style={{ height: compact ? "auto" : height, "--sps-accent": accent, "--sps-font": titleFont }}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKey}
      >
        <style>{CSS}</style>
        <div className="sps-media">
          {slides.map((slide, i) => (
            <div
              key={slide.title}
              className="sps-shot"
              data-on={i === index ? "" : undefined}
              aria-hidden={i !== index}
              ref={(el) => {
                shots.current[i] = el;
              }}
            >
              <div className="sps-img">
                <img src={slide.image} alt={slide.alt || slide.title} width={900} height={1100} draggable={false} />
              </div>
            </div>
          ))}
        </div>
        <ul className="sps-dots" aria-label="Choose a topic">
          {slides.map((slide, i) => (
            <li key={slide.title}>
              <button type="button" className="sps-dot" aria-label={slide.title} aria-current={i === index ? "true" : undefined} onClick={() => jump(i)}>
                <img src={slide.thumb || slide.image} alt="" width={42} height={42} draggable={false} />
              </button>
            </li>
          ))}
        </ul>
        <div className="sps-panel">
          <div className="sps-copy" aria-live="polite">
            {slides.map((slide, i) => (
              <div
                key={slide.title}
                className="sps-block"
                data-on={i === index ? "" : undefined}
                aria-hidden={i !== index}
                ref={(el) => {
                  blocks.current[i] = el;
                }}
              >
                <div className="sps-count" data-sps-l="">
                  <span className="sps-now" aria-hidden="true">{pad2(i + 1)}</span>
                  <i />
                  <span className="sps-all" aria-hidden="true">{pad2(n)}</span>
                  <span className="sps-sr">{`Topic ${i + 1} of ${n}`}</span>
                </div>
                <p className="sps-kicker" data-sps-l="">{slide.kicker}</p>
                <h2 className="sps-title" data-sps-l="">{slide.title}</h2>
                <p className="sps-desc" data-sps-l="">{slide.description}</p>
              </div>
            ))}
          </div>
          <div className="sps-arrows">
            <button type="button" className="sps-arrow" aria-label="Previous topic" onClick={() => jump(current.current - 1, -1)}>
              <Arrow up />
            </button>
            <button type="button" className="sps-arrow" aria-label="Next topic" onClick={() => jump(current.current + 1, 1)}>
              <Arrow />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
