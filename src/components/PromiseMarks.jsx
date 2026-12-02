export function PromiseMarks() {
  return (
    <ul className="promise-list">
      <li>
        <LeafIcon />
        <strong>Natural goodness</strong>
        <span>Ingredients for everyday meals</span>
      </li>
      <li>
        <ShieldIcon />
        <strong>Quality in mind</strong>
        <span>At the heart of the range</span>
      </li>
      <li>
        <SproutIcon />
        <strong>Close to the field</strong>
        <span>Food that starts outside</span>
      </li>
      <li>
        <HeartIcon />
        <strong>For your home</strong>
        <span>A pantry kept close</span>
      </li>
    </ul>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 22c8-1 14-8 16-16-8 1-15 7-16 16z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M11 19c3-3 7-6 11-8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 5l9 3v8c0 6-4 9-9 11-5-2-9-5-9-11V8l9-3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function SproutIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 27V15" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 17c0-6 5-9 10-9-1 6-5 9-10 9zM16 20c0-5-5-8-10-8 1 5 5 8 10 8z" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 25s-8-5-8-11a4.5 4.5 0 0 1 8-2 4.5 4.5 0 0 1 8 2c0 6-8 11-8 11z" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
