import { useState } from "react";
import { faqs } from "../data/site";

export function Faq() {
  const [open, setOpen] = useState(() => new Set());

  function toggle(index) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <section className="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <p className="eyebrow">Questions</p>
        <h2 id="faq-title">Before you write to us.</h2>
        <div className="faq-list">
          {faqs.map((item, index) => {
            const expanded = open.has(index);
            return (
              <div key={item.q} className={expanded ? "faq-item is-open" : "faq-item"}>
                <h3>
                  <button type="button" aria-expanded={expanded} onClick={() => toggle(index)}>
                    {item.q}
                    <span aria-hidden="true">{expanded ? "–" : "+"}</span>
                  </button>
                </h3>
                <div className="faq-panel" inert={expanded ? undefined : true}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
