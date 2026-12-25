import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import "./Navbar.css";

const LOGO_IMG =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp";

/* ---------- Menu data ---------- */
const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Rooms & Suites', href: '/rooms' },
  { label: 'Services', href: '/services' },
  { label: 'Offer', href: '/offer' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Our Happy Clients', href: '/clients' },
  { label: 'FAQ', href: '/faq' },
  { label: 'News', href: '/news' },
  { label: 'Contact', href: '/contact' },
];

const DESKTOP_MIN = 1280;

/* ---------- Close Icon ---------- */
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path
      d="M6 6l12 12M18 6L6 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/* ---------- Arrow Icon ---------- */
const ArrowIcon = () => (
  <svg
    className="navbar__cta-arrow"
    viewBox="0 0 24 24"
    width="16"
    height="16"
    aria-hidden="true"
  >
    <path
      d="M5 12h14m-7-7l7 7-7 7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ---------- Navbar Component ---------- */
const Navbar = () => {
  const { pathname } = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navRef = useRef(null);

  /* ---------- Active Link ---------- */
  const isActive = (href) =>
    href === '/'
      ? pathname === '/'
      : pathname.startsWith(href);

  /* ---------- Page Change ---------- */
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  /* ---------- Scroll Effect + Progress ---------- */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;

      setScrolled(y > 24);

      const max =
        document.documentElement.scrollHeight - window.innerHeight;

      const progress =
        max > 0 ? Math.min(y / max, 1) : 0;

      if (navRef.current) {
        navRef.current.style.setProperty(
          '--progress',
          progress.toFixed(3)
        );
      }
    };

    onScroll();

    window.addEventListener('scroll', onScroll, {
      passive: true,
    });

    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  /* ---------- Lock Body Scroll ---------- */
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  /* ---------- Escape Key + Desktop Resize ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= DESKTOP_MIN) {
        setDrawerOpen(false);
      }
    };

    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  /* ---------- Close Drawer ---------- */
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <header
        className={`navbar ${
          scrolled ? 'navbar--scrolled' : ''
        }`}
        ref={navRef}
      >
        <div className="navbar__container">

          {/* Logo */}
          <Link
            to="/"
            className="navbar__brand"
            aria-label="SriKshetra Residency, Puri - Home"
          >
            <span className="navbar__logo">
              <img
                src={LOGO_IMG}
                alt="SriKshetra Residency Puri"
                className="navbar__logo-img"
                draggable="false"
              />
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="navbar__nav"
            aria-label="Primary"
          >
            <ul className="navbar__menu">
              {NAV_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className="navbar__item"
                >
                  <Link
                    to={item.href}
                    className={`navbar__link ${
                      isActive(item.href)
                        ? 'navbar__link--active'
                        : ''
                    }`}
                    aria-current={
                      isActive(item.href) ? 'page' : undefined
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Actions */}
          <div className="navbar__actions">

            {/* Book Your Stay - Desktop */}
            <Link
              to="/contact"
              className="navbar__cta"
            >
              <span>Book Your Stay</span>
              <ArrowIcon />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className={`navbar__toggle ${
                drawerOpen ? 'navbar__toggle--active' : ''
              }`}
              aria-label={
                drawerOpen ? 'Close menu' : 'Open menu'
              }
              aria-expanded={drawerOpen}
              onClick={() =>
                setDrawerOpen((v) => !v)
              }
            >
              <span className="navbar__toggle-line" />
              <span className="navbar__toggle-line" />
              <span className="navbar__toggle-line" />
            </button>

          </div>
        </div>

        {/* Scroll Progress Line */}
        <span
          className="navbar__progress"
          aria-hidden="true"
        />
      </header>

      {/* Mobile Overlay */}
      <div
        className={`navbar__overlay ${
          drawerOpen ? 'navbar__overlay--show' : ''
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Mobile Drawer */}
      <aside
        className={`navbar__drawer ${
          drawerOpen ? 'navbar__drawer--open' : ''
        }`}
        aria-hidden={!drawerOpen}
        aria-label="Mobile menu"
      >

        {/* Drawer Header */}
        <div className="navbar__drawer-head">

          <span className="navbar__drawer-logo">
            <img
              src={LOGO_IMG}
              alt="SriKshetra Residency"
              className="navbar__drawer-logo-img"
            />
          </span>

          <button
            type="button"
            className="navbar__drawer-close"
            aria-label="Close menu"
            onClick={closeDrawer}
          >
            <CloseIcon />
          </button>

        </div>

        {/* Drawer Navigation */}
        <ul className="navbar__drawer-list">
          {NAV_ITEMS.map((item, i) => (
            <li
              key={item.label}
              style={{ '--i': i }}
              className={`navbar__drawer-item ${
                isActive(item.href)
                  ? 'navbar__drawer-item--active'
                  : ''
              }`}
            >
              <Link
                to={item.href}
                className="navbar__drawer-link"
                onClick={closeDrawer}
                aria-current={
                  isActive(item.href) ? 'page' : undefined
                }
              >
                <span className="navbar__drawer-label">
                  {item.label}
                </span>

                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ul>

        {/* Drawer Footer */}
        <div className="navbar__drawer-foot">

          {/* Book Your Stay - Mobile */}
          <Link
            to="/contact"
            className="navbar__cta navbar__cta--block"
            onClick={closeDrawer}
          >
            <span>Book Your Stay</span>
            <ArrowIcon />
          </Link>

          <p className="navbar__drawer-tagline">
            Stay Closer to the Divine
          </p>

        </div>
      </aside>

      {/* Navbar Spacer */}
      <div
        className="navbar__spacer"
        aria-hidden="true"
      />
    </>
  );
};

export default Navbar;