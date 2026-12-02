import { useEffect, useRef } from "react";

export function useSoftParallax() {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 700px)");
    if (reduce.matches || phone.matches) return undefined;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const rate = phone.matches ? 0.04 : 0.12;
        const shift = Math.max(-48, Math.min(48, -rect.top * rate));
        node.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onScroll);
    };
  }, []);

  return ref;
}
