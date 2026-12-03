import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useCatalogue } from "../context/CatalogueContext";
import { useWishlist } from "../context/WishlistContext";
import { IconBag, IconHeart, IconUser } from "./icons";
import { ShopMenu } from "./ShopMenu";

function SearchMark() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 16l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function HeaderSearch({ variant = "bar" }) {
  const { products } = useCatalogue();
  const navigate = useNavigate();
  const root = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = variant === "hero" ? "hero-suggest" : "header-suggest";
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((product) => product.name.toLowerCase().includes(q))
      .sort((a, b) => Number(b.name.toLowerCase().startsWith(q)) - Number(a.name.toLowerCase().startsWith(q)) || a.name.localeCompare(b.name))
      .slice(0, 6);
  }, [products, query]);

  useEffect(() => {
    function onPointer(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  function goSearch(event) {
    event?.preventDefault();
    const q = query.trim();
    setOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  function openProduct(slug) {
    setOpen(false);
    navigate(`/product/${slug}`);
  }

  function onKey(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(matches.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(-1, index - 1));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter" && open && active >= 0 && matches[active]) {
      event.preventDefault();
      openProduct(matches[active].slug);
    }
  }

  return (
    <div className={`header-search${variant === "hero" ? " is-hero" : ""}`} ref={root}>
      <form className={variant === "hero" ? "gf-search" : "header-search-form"} role="search" onSubmit={goSearch}>
        <input
          aria-label="Search the shop"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={active >= 0 && matches[active] ? `${variant}-suggest-${matches[active].slug}` : undefined}
          placeholder="Search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
        />
        <button type="submit" aria-label="Search"><SearchMark /></button>
      </form>
      {open ? (
        <div className="header-suggest" id={listId} role="listbox">
          {!query.trim() ? <p>Type a product name.</p> : null}
          {query.trim() && matches.length === 0 ? <p>No products match.</p> : null}
          {matches.map((product, index) => (
            <button
              key={product.slug}
              id={`${variant}-suggest-${product.slug}`}
              type="button"
              role="option"
              aria-selected={index === active}
              className={index === active ? "is-on" : undefined}
              onMouseEnter={() => setActive(index)}
              onClick={() => openProduct(product.slug)}
            >
              {product.image ? <img src={product.image} alt="" /> : <span className="header-suggest-gap" />}
              <span>{product.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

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

  const home = pathname === "/";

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
    const onScroll = () => {
      if (pathname !== "/") {
        setScrolled(window.scrollY > 12);
        return;
      }
      const hero = document.querySelector(".gf-hero");
      const past = hero ? hero.offsetTop + hero.offsetHeight - 24 : 420;
      setScrolled(window.scrollY > past);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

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
    <header className={`site-header${home && !scrolled && !menu && !drawerOpen ? " is-home" : " is-solid"}${scrolled ? " is-scrolled" : ""}`} onMouseLeave={() => setShopMenu(false)}>
      <div className="header-bar">
        <Link to="/" className="logo" aria-label="Seido Organics, home" onClick={onLogoClick}>
          <img src="/brand/logo-dark.png" alt="" />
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
          <HeaderSearch />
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
            className={menu ? "menu-toggle is-open" : "menu-toggle"}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => {
              closeDrawer();
              setShopMenu(false);
              setMenu((open) => !open);
            }}
          >
            <span />
            <span />
            <span />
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

      {menu
        ? createPortal(
            <>
              <button type="button" className="nav-backdrop" aria-label="Close menu" onClick={() => setMenu(false)} />
              <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile">
                <div className="drawer-head">
                  <img src="/brand/logo-dark.png" alt="Seido Organics" />
                  <button type="button" className="drawer-x" aria-label="Close menu" onClick={() => setMenu(false)}>
                    <span /><span />
                  </button>
                </div>
                <div className="drawer-links">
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
                </div>
                <p className="drawer-label">Your pantry</p>
                <div className="drawer-links">
                  <Link to="/account" onClick={() => setMenu(false)}>Account</Link>
                  <Link to="/wishlist" onClick={() => setMenu(false)}>Wishlist{saved ? <span className="count">{saved}</span> : null}</Link>
                  <button type="button" onClick={openCart}>Cart{count ? <span className="count">{count}</span> : null}</button>
                </div>
                <HeaderSearch />
              </nav>
            </>,
            document.body,
          )
        : null}
    </header>
  );
}
