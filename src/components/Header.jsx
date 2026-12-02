import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { IconBag, IconHeart, IconUser } from "./icons";
import { ShopMenu } from "./ShopMenu";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

export function Header() {
  const { pathname } = useLocation();
  const { count, drawerOpen, openDrawer, closeDrawer } = useCart();
  const { count: saved } = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [shopMenu, setShopMenu] = useState(false);
  const [bump, setBump] = useState(false);
  const previousCount = useRef(count);

  const overlayCapable = false;

  const solid = scrolled || menu || drawerOpen || !overlayCapable;

  useEffect(() => {
    setMenu(false);
    setShopMenu(false);
    closeDrawer();
    setScrolled(window.scrollY > 16);
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (previousCount.current === count) return undefined;
    previousCount.current = count;
    setBump(true);
    const timer = window.setTimeout(() => setBump(false), 320);
    return () => window.clearTimeout(timer);
  }, [count]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1080px)");
    const onChange = () => {
      if (media.matches) setMenu(false);
    };
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenu(false);
        setShopMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu || drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu, drawerOpen]);

  function onLogoClick(event) {
    setMenu(false);
    if (pathname === "/") {
      event.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
  }

  function openCart() {
    setMenu(false);
    openDrawer();
  }

  const cartLabel = count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart";
  const wishLabel = saved ? `Wishlist, ${saved} ${saved === 1 ? "product" : "products"}` : "Wishlist";

  return (
    <header className={`site-header is-solid${scrolled ? " is-scrolled" : ""}`} onMouseLeave={() => setShopMenu(false)}>
      <div className="header-bar">
        <Link to="/" className="logo" aria-label="Seido Organics, home" onClick={onLogoClick}>
          <img src={solid ? "/brand/logo-dark.png" : "/brand/logo-light.png"} alt="" />
        </Link>

        <nav className="desk-nav" aria-label="Primary">
          {links.map((item) =>
            item.to === "/shop" ? (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "shop-trigger active" : "shop-trigger")}
                aria-expanded={shopMenu}
                onMouseEnter={() => setShopMenu(true)}
                onFocus={() => setShopMenu(true)}
                onClick={() => setShopMenu(true)}
              >
                {item.label}
              </NavLink>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onMouseEnter={() => setShopMenu(false)}
                onFocus={() => setShopMenu(false)}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="header-end">
          <Link to="/account" className="icon-tool" aria-label="Account">
            <IconUser />
          </Link>
          <Link to="/wishlist" className="icon-tool" aria-label={wishLabel}>
            <IconHeart filled={saved > 0} />
            {saved > 0 ? <span className="count">{saved}</span> : null}
          </Link>
          <button type="button" className="icon-tool" aria-label={cartLabel} aria-expanded={drawerOpen} onClick={openCart}>
            <IconBag />
            {count > 0 ? <span className={bump ? "count is-bump" : "count"}>{count}</span> : null}
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => {
              closeDrawer();
              setShopMenu(false);
              setMenu((open) => !open);
            }}
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {shopMenu && !menu ? (
        <div className="mega" onMouseEnter={() => setShopMenu(true)}>
          <div className="wrap">
            <ShopMenu onNavigate={() => setShopMenu(false)} />
          </div>
        </div>
      ) : null}

      {menu ? (
        <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile">
          {links.map((item) =>
            item.to === "/shop" ? (
              <div className="mobile-shop" key={item.to}>
                <button type="button" aria-expanded={shopMenu} onClick={() => setShopMenu((open) => !open)}>
                  Shop
                </button>
                {shopMenu ? <ShopMenu onNavigate={() => setMenu(false)} /> : null}
              </div>
            ) : (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenu(false)}>
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
      ) : null}
    </header>
  );
}
