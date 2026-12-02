import { useSoftParallax } from "./useSoftParallax";

export function Mast({ eyebrow, title, lede, image, alt, wide = false, logo = false, action = null, tone = "" }) {
  const bgRef = useSoftParallax();
  const classes = ["mast", image ? "mast-photo mast-cinematic" : "", wide ? "mast-wide" : "", tone].filter(Boolean).join(" ");
  return (
    <header className={classes}>
      {image ? (
        <div className="mast-bg" ref={bgRef}>
          <img src={image} alt={alt || ""} />
        </div>
      ) : null}
      <div className="wrap mast-inner">
        <div className="mast-panel">
          {logo ? <img className="mast-logo" src="/brand/logo-light.png" alt="Seido Organics" /> : null}
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h1>{title}</h1>
          {lede ? <p className="lede">{lede}</p> : null}
          {action ? <div className="mast-actions">{action}</div> : null}
        </div>
      </div>
    </header>
  );
}
