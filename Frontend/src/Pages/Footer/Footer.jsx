import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import "./Footer.css";

const LOGO_IMG =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp";

/* ---------- Footer data (same sections as the navbar) ---------- */
const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Rooms & Suites', href: '/rooms' },
  { label: 'Services', href: '/services' },
  { label: 'Contact', href: '/contact' },
];

const USEFUL_LINKS = [
  { label: 'Offer', href: '/offer' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Our Happy Clients', href: '/clients' },
  { label: 'FAQ', href: '/faq' },
  { label: 'News', href: '/news' },
];

const ADDRESS_TEXT = 'Plot No:- 001, Hati Sala, Near Asha Kalyani Mandap, Puri, 752001';
const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `SriKshetra Residency, ${ADDRESS_TEXT}`
)}`;

const CONTACTS = [
  {
    key: 'phone',
    label: 'Call us anytime',
    value: '+91 77356 82314',
    href: 'tel:+917735682314',
    icon: 'phone',
    external: false,
  },
  {
    key: 'mail',
    label: 'Send us an email',
    value: 'info@srikshetraresidency.com',
    href: 'mailto:info@srikshetraresidency.com',
    icon: 'mail',
    external: false,
  },
  {
    key: 'address',
    label: 'Address (Open in Maps)',
    value: ADDRESS_TEXT,
    href: GOOGLE_MAPS_URL,
    icon: 'pin',
    external: true,
  },
];

const SOCIALS = [
  { key: 'facebook', label: 'Facebook', href: '#' },
  { key: 'instagram', label: 'Instagram', href: '#' },
  { key: 'youtube', label: 'YouTube', href: '#' },
  { key: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/917735682314' },
];

/* ---------- Icons ---------- */
const Icon = ({ name }) => {
  const common = {
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (name) {
    case 'phone':
      return (
        <svg {...common}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...common}>
          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      );
    case 'send':
      return (
        <svg {...common} width={16} height={16}>
          <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...common} width={16} height={16} strokeWidth={2.2}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case 'facebook':
      return (
        <svg {...common} width={18} height={18}>
          <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...common} width={18} height={18}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...common} width={18} height={18}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10.5 9.5v5l4.5-2.5-4.5-2.5z" fill="currentColor" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg {...common} width={18} height={18}>
          <path d="M4 20l1.2-4A8 8 0 1 1 8.2 19L4 20z" />
          <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .7a3 3 0 0 1-1.7-1.7l.7-1-1-2L9 9.5z" />
        </svg>
      );
    default:
      return null;
  }
};

/* ---------- Section: brand + subscribe ---------- */
const FooterBrand = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | done | error

  const onSubmit = (e) => {
    e.preventDefault();
    const ok = /^\S+@\S+\.\S+$/.test(email);
    if (!ok) {
      setStatus('error');
      return;
    }
    // TODO: connect to your newsletter API here
    setStatus('done');
    setEmail('');
  };

  return (
    <div className="footer__brand">
      <Link to="/" className="footer__logo" aria-label="SriKshetra Residency, Puri - Home">
        <img src={LOGO_IMG} alt="SriKshetra Residency Puri" className="footer__logo-img" draggable="false" />
      </Link>

      <p className="footer__about">
        Pure-veg stay just minutes from Shree Jagannath Temple. Clean rooms, warm service and a calm place to
        return to after darshan.
      </p>

      <h3 className="footer__subtitle">Get updates and offers</h3>

      <form className="footer__subscribe" onSubmit={onSubmit} noValidate>
        <label htmlFor="footer-email" className="footer__sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          className="footer__subscribe-input"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          aria-invalid={status === 'error'}
        />
        <button type="submit" className="footer__subscribe-btn">
          <span>Subscribe</span>
          <Icon name="send" />
        </button>
      </form>
      <p className={`footer__subscribe-note footer__subscribe-note--${status}`} role="status">
        {status === 'done' && 'Thank you. You are subscribed to our updates.'}
        {status === 'error' && 'Enter a valid email address, for example name@email.com.'}
      </p>

      <div className="footer__brand-row">
        <ul className="footer__socials">
          {SOCIALS.map((s) => (
            <li key={s.key}>
              <a
                href={s.href}
                className="footer__social"
                aria-label={s.label}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                <Icon name={s.key} />
              </a>
            </li>
          ))}
        </ul>

        <Link to="/booking" className="footer__cta">
          <span>Book Your Stay</span>
          <Icon name="arrow" />
        </Link>
      </div>
    </div>
  );
};

/* ---------- Section: link column ---------- */
const FooterLinks = ({ title, links }) => (
  <nav className="footer__col" aria-label={title}>
    <h3 className="footer__title">{title}</h3>
    <ul className="footer__list">
      {links.map((l) => (
        <li key={l.label}>
          <Link to={l.href} className="footer__link">
            <span className="footer__link-dash" aria-hidden="true" />
            <span>{l.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

/* ---------- Section: contact column ---------- */
const FooterContact = () => (
  <div className="footer__col footer__col--contact">
    <h3 className="footer__title">Contact Us</h3>
    <ul className="footer__contact-list">
      {CONTACTS.map((c) => (
        <li key={c.key}>
          <a
            href={c.href}
            className="footer__contact-card"
            target={c.external ? '_blank' : undefined}
            rel={c.external ? 'noopener noreferrer' : undefined}
            aria-label={c.external ? `${c.label}: ${c.value} (opens in Google Maps)` : `${c.label}: ${c.value}`}
          >
            <span className="footer__contact-icon">
              <Icon name={c.icon} />
            </span>
            <span className="footer__contact-text">
              <span className="footer__contact-label">{c.label}</span>
              <span className="footer__contact-value">{c.value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  </div>
);

/* ---------- Section: bottom bar ---------- */
const FooterBottom = () => (
  <div className="footer__bottom">
    <p className="footer__copy">
      &copy; {new Date().getFullYear()} SriKshetra Residency, Puri. All rights reserved.
    </p>
    <p className="footer__credit">
      Designed &amp; developed by{' '}
      <a
        href="https://prwebstock.com/"
        className="footer__credit-link"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="PR WEBSTOCK (opens in a new tab)"
      >
        PR WEBSTOCK
      </a>
    </p>
    <ul className="footer__legal">
      <li><Link to="/privacy" className="footer__legal-link">Privacy Policy</Link></li>
      <li><Link to="/terms" className="footer__legal-link">Terms &amp; Conditions</Link></li>
    </ul>
  </div>
);

/* ---------- Main component ---------- */
const Footer = () => (
  <footer className="footer">
    <div className="footer__bg" aria-hidden="true">
      <span className="footer__glow footer__glow--teal" />
      <span className="footer__glow footer__glow--gold" />
      <span className="footer__pattern" />
    </div>

    <div className="footer__container footer__container--main">
      <div className="footer__main">
        <FooterBrand />
        <FooterLinks title="Quick Links" links={QUICK_LINKS} />
        <FooterLinks title="Useful Links" links={USEFUL_LINKS} />
        <FooterContact />
      </div>
    </div>

    {/* Bottom bar: leaves safe space for the floating Enquire / Call / WhatsApp buttons */}
    <div className="footer__bottom-wrap">
      <div className="footer__container">
        <FooterBottom />
      </div>
    </div>
  </footer>
);

export default Footer;