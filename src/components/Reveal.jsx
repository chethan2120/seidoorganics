import { useEffect, useRef, useState } from "react";

export function Reveal({ children, className = "", as: Tag = "div", delay = 0, variant = "up", slow = false }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 700px), (max-height: 520px)");
    const sync = () => setLight(phone.matches);
    sync();
    phone.addEventListener("change", sync);
    if (reduce.matches) {
      setShown(true);
      return () => phone.removeEventListener("change", sync);
    }
    const visible = () => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom > 8 && rect.top < window.innerHeight * 0.96;
    };
    const reveal = () => {
      if (visible()) setShown(true);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0, rootMargin: "0px" }
    );
    observer.observe(el);
    reveal();
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
    const fallback = window.setTimeout(reveal, 600);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("resize", reveal);
      window.clearTimeout(fallback);
      phone.removeEventListener("change", sync);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${light ? "up" : variant}${slow ? " reveal-photo" : ""}${shown ? " is-in" : ""} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
