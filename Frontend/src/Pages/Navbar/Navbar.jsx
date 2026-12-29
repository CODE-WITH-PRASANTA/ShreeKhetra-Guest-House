import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogIn, LogOut, Mail, Phone, ShieldCheck, User, CalendarCheck, KeyRound } from 'lucide-react';
import { API_BASE, resolveMediaUrl } from '../../config/api';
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
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem('userToken');
      const raw = localStorage.getItem('userProfile');
      return token && raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const navRef = useRef(null);
  const userMenuRef = useRef(null);

  const syncUser = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const raw = localStorage.getItem('userProfile');
      if (raw) setUser(JSON.parse(raw));
      const res = await fetch(`${API_BASE}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem('userProfile', JSON.stringify(data.user));
        }
      } else if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userProfile');
        setUser(null);
      }
    } catch {
      // keep cached profile if backend temporarily unreachable
    }
  }, []);

  useEffect(() => {
    syncUser();
  }, [pathname, syncUser]);

  useEffect(() => {
    const onAuthChange = () => syncUser();
    window.addEventListener('userAuthChanged', onAuthChange);
    window.addEventListener('storage', onAuthChange);
    return () => {
      window.removeEventListener('userAuthChanged', onAuthChange);
      window.removeEventListener('storage', onAuthChange);
    };
  }, [syncUser]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [userMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userProfile');
    sessionStorage.removeItem('pendingBookingTraveller');
    setUser(null);
    setUserMenuOpen(false);
    setDrawerOpen(false);
    window.dispatchEvent(new Event('userAuthChanged'));
    if (pathname === '/booking-review' || pathname.startsWith('/myprofile') || pathname.startsWith('/account')) {
      navigate('/login');
    }
  };

  const openAccountTab = (tab) => {
    setUserMenuOpen(false);
    setDrawerOpen(false);
    navigate('/myprofile', { state: { tab } });
  };

  const userInitial = (user?.name || 'G').trim().charAt(0).toUpperCase();
  const userFirstName = (user?.name || 'Guest').trim().split(/\s+/)[0];
  const userAvatarUrl = user?.avatar ? resolveMediaUrl(user.avatar) : '';

  useEffect(() => {
    setAvatarError(false);
  }, [userAvatarUrl]);

  /* ---------- Active Link ---------- */
  const isActive = (href) =>
    href === '/'
      ? pathname === '/'
      : pathname.startsWith(href);

  /* ---------- Page Change ---------- */
  useEffect(() => {
    setDrawerOpen(false);
    setUserMenuOpen(false);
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

            {/* Desktop User Profile / Login */}
            {user ? (
              <div className="navbar__userWrap" ref={userMenuRef}>
                <button
                  type="button"
                  className={`navbar__userBtn ${userMenuOpen ? 'is-open' : ''}`}
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-expanded={userMenuOpen}
                >
                  <span className="navbar__userAvatar">
                    {userAvatarUrl && !avatarError ? (
                      <img
                        src={userAvatarUrl}
                        alt={user.name}
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      userInitial
                    )}
                  </span>
                  <span className="navbar__userName">{userFirstName}</span>
                  <ChevronDown size={15} className="navbar__userChevron" />
                </button>

                {userMenuOpen && (
                  <div className="navbar__userMenu">
                    <div className="navbar__userMenuHead">
                      <span className="navbar__userAvatar is-lg">
                        {userAvatarUrl && !avatarError ? (
                          <img
                            src={userAvatarUrl}
                            alt={user.name}
                            onError={() => setAvatarError(true)}
                          />
                        ) : (
                          userInitial
                        )}
                      </span>
                      <div className="navbar__userMenuInfo">
                        <strong>{user.name}</strong>
                        <span className="navbar__userBadge">
                          <ShieldCheck size={12} /> Verified Guest
                        </span>
                      </div>
                    </div>

                    <div className="navbar__userMenuDetails">
                      <div>
                        <Mail size={14} />
                        <span>{user.email}</span>
                      </div>
                      {user.phone && (
                        <div>
                          <Phone size={14} />
                          <span>{user.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="navbar__userMenuActions">
                      <button
                        type="button"
                        onClick={() => openAccountTab('profile')}
                      >
                        <User size={15} />
                        <span>My Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openAccountTab('bookings')}
                      >
                        <CalendarCheck size={15} />
                        <span>My Booking</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openAccountTab('password')}
                      >
                        <KeyRound size={15} />
                        <span>Reset Password</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className="navbar__userLogout"
                      onClick={handleLogout}
                    >
                      <LogOut size={15} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="navbar__loginBtn">
                <LogIn size={15} />
                <span>Login</span>
              </Link>
            )}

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

          {user ? (
            <div className="navbar__drawerUser">
              <div className="navbar__drawerUserTop">
                <span className="navbar__userAvatar">
                  {userAvatarUrl && !avatarError ? (
                    <img
                      src={userAvatarUrl}
                      alt={user.name}
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    userInitial
                  )}
                </span>
                <div className="navbar__drawerUserMeta">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                  {user.phone && <small>{user.phone}</small>}
                </div>
              </div>
              <div className="navbar__userMenuActions">
                <button type="button" onClick={() => openAccountTab('profile')}>
                  <User size={15} />
                  <span>My Profile</span>
                </button>
                <button type="button" onClick={() => openAccountTab('bookings')}>
                  <CalendarCheck size={15} />
                  <span>My Booking</span>
                </button>
                <button type="button" onClick={() => openAccountTab('password')}>
                  <KeyRound size={15} />
                  <span>Reset Password</span>
                </button>
              </div>
              <button
                type="button"
                className="navbar__userLogout"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="navbar__drawerLoginBtn"
              onClick={closeDrawer}
            >
              <LogIn size={16} />
              <span>Guest Login</span>
            </Link>
          )}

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