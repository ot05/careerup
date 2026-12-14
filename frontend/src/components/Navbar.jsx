// Sticky top bar: logo, link to the offers, and login / dashboard / logout links.
// On small screens the links are hidden behind a "menu" button.

import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { getDashboardPath, useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

// NavLink gives isActive: the current page gets an extra class
function linkClass({ isActive }) {
  return isActive ? "navbar__link navbar__link--active" : "navbar__link";
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  async function handleLogout() {
    closeMenu();
    await logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          Career<span className="navbar__logo-accent">Up</span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={isMenuOpen}
          aria-controls="main-menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span className="sr-only">{isMenuOpen ? "Close the menu" : "Open the menu"}</span>
          <span className="navbar__toggle-bar" aria-hidden="true"></span>
          <span className="navbar__toggle-bar" aria-hidden="true"></span>
          <span className="navbar__toggle-bar" aria-hidden="true"></span>
        </button>

        <nav
          id="main-menu"
          className={isMenuOpen ? "navbar__menu navbar__menu--open" : "navbar__menu"}
          aria-label="Main"
        >
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>
            Find offers
          </NavLink>

          {user ? (
            <>
              <NavLink to={getDashboardPath(user.role)} className={linkClass} onClick={closeMenu}>
                Dashboard
              </NavLink>
              <span className="navbar__user">
                <Avatar name={user.name} size="small" />
                {user.name}
              </span>
              <button type="button" className="btn btn--ghost btn--small" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={closeMenu}>
                Log in
              </NavLink>
              <Link to="/register" className="btn btn--primary btn--small" onClick={closeMenu}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
