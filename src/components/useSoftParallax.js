import { createElement, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useSoftParallax(amount = 10) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia("(max-width: 700px)");
    let ctx;

    const mount = () => {
      ctx?.revert();
      ctx = undefined;
      if (reduce.matches || phone.matches) {
        gsap.set(node, { clearProps: "transform" });
        return;
      }
      ctx = gsap.context(() => {
        gsap.fromTo(
          node,
          { y: -amount, scale: 1.045 },
          {
            y: amount,
            scale: 1.045,
            ease: "none",
            scrollTrigger: {
              trigger: node.parentElement || node,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          },
        );
      });
    };

    mount();
    reduce.addEventListener("change", mount);
    phone.addEventListener("change", mount);
    return () => {
      ctx?.revert();
      reduce.removeEventListener("change", mount);
      phone.removeEventListener("change", mount);
    };
  }, [amount]);

  return ref;
}

export function SoftImage({ amount = 10, ...props }) {
  const ref = useSoftParallax(amount);
  return createElement("img", { ...props, ref });
}
