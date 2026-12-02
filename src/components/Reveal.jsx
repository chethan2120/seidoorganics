import { useEffect, useRef, useState } from "react";

export function Reveal({ children, className = "", as: Tag = "div", delay = 0, variant = "up" }) {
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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (phone.matches) {
          if (entry.isIntersecting) setShown(true);
          return;
        }
        setShown(entry.isIntersecting);
      },
      phone.matches
        ? { threshold: 0, rootMargin: "0px 0px 12% 0px" }
        : { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      phone.removeEventListener("change", sync);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${light ? "up" : variant}${shown ? " is-in" : ""} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
