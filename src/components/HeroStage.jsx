import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { HeaderSearch } from "./Header";
import { IconBag, IconHeart, IconUser } from "./icons";

const slides = [
  { src: "/images/look/hero-pantry.jpg", alt: "Paper bags, a jar of honey and almonds on a wooden table" },
  { src: "/images/look/why-grains.jpg", alt: "Bowls of wheat berries and white rice on a wooden table" },
  { src: "/images/look/why-spices.jpg", alt: "Turmeric, cumin and black pepper in small bowls" },
];

function Seal() {
  return (
    <div className="gf-seal">
      <div className="gf-seal-face">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="gf-seal-ring" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" />
          </defs>
          <circle cx="100" cy="100" r="96" fill="#f6efe2" stroke="#294735" strokeWidth="1.2" />
          <circle cx="100" cy="100" r="58" fill="none" stroke="rgba(41,71,53,0.28)" strokeWidth="1" />
          <text fill="#294735" fontSize="13.5" fontFamily="League Spartan, Manrope, sans-serif" fontWeight="600">
            <textPath href="#gf-seal-ring" textLength="452" lengthAdjust="spacing">
              ROOTED IN NATURE • WHOLESOME GOODNESS • SEIDO ORGANICS •
            </textPath>
          </text>
          <path
            d="M100 78l4.2 12.2H117l-10.2 7.4 3.9 12.2L100 102.6 89.3 109.8l3.9-12.2L83 90.2h12.8L100 78z"
            fill="#c49a61"
          />
        </svg>
      </div>
    </div>
  );
}

function LeafMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M5 15c6-10 12-12 15-12-1 6-5 12-12 14-1 0-2-1-3-2z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 14c3-3 6-6 9-8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function HeroStage() {
  const { count, openDrawer } = useCart();
  const { count: saved } = useWishlist();
  const [slide, setSlide] = useState(0);
  const cartLabel = count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart";
  const wishLabel = saved ? `Wishlist, ${saved} ${saved === 1 ? "product" : "products"}` : "Wishlist";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="gf-hero" aria-labelledby="gf-title">
      <div className="gf-shell">
        <div className="gf-top">
          <Link to="/" className="gf-logo" aria-label="Seido Organics, home">
            <img src="/brand/logo-dark.png" alt="" />
          </Link>
          <nav className="gf-nav" aria-label="In the field">
            <Link to="/">Home</Link>
            <Link to="/shop">Shop</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="gf-tools">
            <HeaderSearch variant="hero" />
            <Link to="/account" className="icon-tool" aria-label="Account"><IconUser /></Link>
            <Link to="/wishlist" className="icon-tool" aria-label={wishLabel}>
              <IconHeart filled={saved > 0} />
              {saved > 0 ? <span className="count">{saved}</span> : null}
            </Link>
            <button type="button" className="icon-tool" aria-label={cartLabel} onClick={openDrawer}>
              <IconBag />
              {count > 0 ? <span className="count">{count}</span> : null}
            </button>
          </div>
        </div>

        <div className="gf-copy">
          <p className="gf-pill-label">Ferozepur, Punjab</p>
          <h1 id="gf-title">Goodness, kept close to the crop.</h1>
          <p className="gf-lead">
            Wheat, rice, spices, honey and dry fruits for an ordinary kitchen. Each listing names the pack and the price.
          </p>
          <div className="gf-actions">
            <Link className="gf-btn" to="/shop">Shop the pantry</Link>
            <Link className="gf-textlink" to="/about">Read our story</Link>
          </div>
          <p className="gf-trust">
            <LeafMark />
            <span>A claim stays off the page until it can be confirmed.</span>
          </p>
        </div>

        <div className="gf-stage">
          <div className="gf-product">
            <div className="gf-slides">
              {slides.map((item, index) => (
                <img
                  key={item.src}
                  className={index === slide ? "is-on" : ""}
                  src={item.src}
                  alt={index === slide ? item.alt : ""}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "low"}
                />
              ))}
            </div>
            <Seal />
          </div>
        </div>
      </div>
    </section>
  );
}
