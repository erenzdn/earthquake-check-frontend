import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LuMenu, LuX } from "react-icons/lu";

const LINKS = [
  { to: "/", label: "Ana sayfa", end: true },
  { to: "/nasil-calisir", label: "Nasıl çalışır" },
  { to: "/hakkimizda", label: "Hakkımızda" },
  { to: "/iletisim", label: "İletişim" }
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link to="/" className="brand" translate="no">
          <img src="/logo.svg" alt="" width="36" height="36" />
          EarthquakeCheck
        </Link>

        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <LuX aria-hidden="true" /> : <LuMenu aria-hidden="true" />}
        </button>

        <nav id="site-nav" className={menuOpen ? "is-open" : undefined} aria-label="Ana menü">
          {LINKS.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end}>{label}</NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
