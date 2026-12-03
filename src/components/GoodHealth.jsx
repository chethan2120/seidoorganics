function SproutIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 40V22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M24 28c-8 1-12-4-13-10 8 0 12 4 13 10z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24 24c7-1 12-6 13-12-8 0-12 5-13 12z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 40h16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 34c8-16 18-20 22-20-1 10-8 20-22 20z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 30c4-4 9-8 14-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function HandLeafIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M16 30c0-6 2-10 6-10 2 0 3 2 3 4v8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M25 28v-6c0-2 2-3 3.5-3s3 1 3 3v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M31.5 27v-4c0-1.6 1.4-2.6 3-2.6 1.5 0 2.5 1 2.5 2.6V30c0 6-4 10-10 10h-2c-5 0-8-3-9-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 16c4-6 10-8 14-7-1 5-6 8-10 8-2 0-3-.4-4-1z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 8l12 5v9c0 8-5 13-12 16-7-3-12-8-12-16v-9l12-5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 24l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const cards = [
  { title: "Naturopathy Led", text: "Inspired by natural wellness.", Icon: SproutIcon },
  { title: "Wholesome & Natural", text: "No artificial additives.", Icon: LeafIcon },
  { title: "Carefully Sourced", text: "From trusted farmers.", Icon: HandLeafIcon },
  { title: "Quality Assured", text: "Tested for quality and safety.", Icon: ShieldIcon },
];

export function GoodHealth() {
  return (
    <section className="good-health" aria-labelledby="good-health-title">
      <div className="wrap">
        <h2 id="good-health-title">WHY THE GOOD HEALTH?</h2>
        <div className="good-health-row">
          {cards.map(({ title, text, Icon }) => (
            <article className="good-health-card" key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p className="good-health-note">Sustainability Focused – Mindful of people and planet</p>
      </div>
    </section>
  );
}
