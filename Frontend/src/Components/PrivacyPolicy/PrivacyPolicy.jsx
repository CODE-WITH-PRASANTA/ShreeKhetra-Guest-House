import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./PrivacyPolicy.css";

const policySections = [
  {
    id: "commitment",
    icon: "lock",
    align: "icon-left",
    title: "Our Commitment",
    lead: "At Srikshetra Residency, we value your trust. This Privacy Policy explains how we collect, use, and protect your personal information when you visit our website, book a stay, or interact with us in Puri.",
    items: [],
  },
  {
    id: "collect",
    icon: "idCard",
    align: "icon-right",
    title: "Information We Collect",
    lead: "We may collect the following information:",
    items: [
      "Personal details like name, email address and phone number",
      "Booking and payment information",
      "Browsing data such as pages visited and preferences",
    ],
  },
  {
    id: "use",
    icon: "gears",
    align: "icon-left",
    title: "How We Use Your Information",
    lead: "Your information helps us to:",
    items: [
      "Process bookings and provide our services",
      "Improve our website and customer experience",
      "Send you updates, offers and promotional information (only if you opt-in)",
    ],
  },
  {
    id: "protection",
    icon: "shieldCheck",
    align: "icon-right",
    title: "Data Protection",
    lead: "We take appropriate security measures to protect your personal data from unauthorized access, alteration, disclosure or destruction.",
    items: [],
  },
  {
    id: "disclosure",
    icon: "handshake",
    align: "icon-left",
    title: "Third-Party Disclosure",
    lead: "We do not sell, trade or rent your personal information to third parties. We may share information with trusted partners only to help us operate our website and services, such as payment gateways or service providers.",
    items: [],
  },
  {
    id: "rights",
    icon: "userShield",
    align: "icon-right",
    title: "Your Rights",
    lead: "You have the right to:",
    items: [
      "Access, update or delete your personal information",
      "Opt-out of receiving promotional emails",
      "Contact us for any privacy-related concerns",
    ],
  },
];

const PolicyIcon = ({ name }) => {
  switch (name) {
    case "lock":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 6L38 11.5V22.5C38 31.8 32 38.8 24 42C16 38.8 10 31.8 10 22.5V11.5L24 6Z"
            fill="#0b7a9a"
            stroke="#0b7a9a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="18.5" y="22" width="11" height="9.5" rx="2" fill="#ffffff" />
          <path
            d="M21 22V19.5C21 17.8 22.3 16.5 24 16.5C25.7 16.5 27 17.8 27 19.5V22"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "idCard":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect
            x="9"
            y="8"
            width="23"
            height="31"
            rx="3.5"
            fill="#ffffff"
            stroke="#12303f"
            strokeWidth="2.4"
          />
          <circle cx="16" cy="16" r="3" fill="#0b7a9a" />
          <path
            d="M11.5 22.5C11.5 20.5 13.5 19.3 16 19.3C18.5 19.3 20.5 20.5 20.5 22.5"
            stroke="#12303f"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M23 15H28M23 20H28M13 28H28M13 33H24"
            stroke="#12303f"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="34" cy="31" r="7.5" fill="#0b7a9a" stroke="#fff8ee" strokeWidth="2" />
          <circle cx="34" cy="29.2" r="2.2" fill="#ffffff" />
          <path
            d="M30.5 35.2C31 33.4 32.4 32.5 34 32.5C35.6 32.5 37 33.4 37.5 35.2"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "gears":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="19" cy="21" r="7.5" fill="#12303f" />
          <circle cx="19" cy="21" r="3" fill="#fff8ee" />
          <path
            d="M19 10.5V13.5M19 28.5V31.5M8.5 21H11.5M26.5 21H29.5M11.6 13.6L13.7 15.7M24.3 26.3L26.4 28.4M26.4 13.6L24.3 15.7M13.7 26.3L11.6 28.4"
            stroke="#12303f"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="30" r="5.5" fill="#0b7a9a" />
          <circle cx="32" cy="30" r="2.1" fill="#fff8ee" />
          <path
            d="M32 22.5V24.5M32 35.5V37.5M24.5 30H26.5M37.5 30H39.5M26.7 24.7L28.1 26.1M35.9 33.9L37.3 35.3M37.3 24.7L35.9 26.1M28.1 33.9L26.7 35.3"
            stroke="#0b7a9a"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "shieldCheck":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 7L37 12.2V22.8C37 31.6 31.5 38.2 24 41.2C16.5 38.2 11 31.6 11 22.8V12.2L24 7Z"
            fill="#12303f"
            stroke="#12303f"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 24.5L22.2 28.2L30 20"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "handshake":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M7 21L14 15L21 20L15 28L7 24V21Z"
            fill="#0b7a9a"
            stroke="#12303f"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M41 21L34 15L27 20L33 28L41 24V21Z"
            fill="#0b7a9a"
            stroke="#12303f"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M19 20L24 23.5L29 20M15.5 27.5L21.5 32.5C22.8 33.5 24.5 33.3 25.5 32L26.5 30.8L28.5 32.2C29.8 33.1 31.5 32.8 32.3 31.5L34 28.5"
            stroke="#12303f"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "userShield":
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="21" cy="16" r="6" fill="#12303f" />
          <path
            d="M10 34C10 28.5 14.8 25 21 25C24.2 25 27.1 26.1 29.1 28"
            stroke="#12303f"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M32.5 24L40 27V32.8C40 37.6 36.8 41.2 32.5 42.8C28.2 41.2 25 37.6 25 32.8V27L32.5 24Z"
            fill="#0b7a9a"
            stroke="#fff8ee"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M30 33.2L31.8 35L35.2 31.2"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

const CheckBulletIcon = () => (
  <svg
    className="PrivacyPolicy__bullet-icon"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8" stroke="#e8892a" strokeWidth="1.6" />
    <path
      d="M6.5 10.3L9 12.8L13.8 7.6"
      stroke="#e8892a"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PrivacyPolicy = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`PrivacyPolicy ${visible ? "PrivacyPolicy--visible" : ""}`}
      ref={sectionRef}
      aria-labelledby="PrivacyPolicy-heading"
    >
      <div className="PrivacyPolicy__container">
        <header className="PrivacyPolicy__header">
          <span className="PrivacyPolicy__eyebrow">SRIKSHETRA RESIDENCY · PURI</span>
          <h1 id="PrivacyPolicy-heading" className="PrivacyPolicy__main-title">
            Privacy Policy
          </h1>
        </header>

        <div className="PrivacyPolicy__list">
          {policySections.map((section, index) => {
            const isRight = section.align === "icon-right";

            return (
              <article
                className={`PrivacyPolicy__row ${
                  isRight ? "PrivacyPolicy__row--reverse" : ""
                }`}
                key={section.id}
                style={{ "--PrivacyPolicy-delay": `${index * 80}ms` }}
              >
                {/* DOM order is always: icon -> divider -> content.
                    CSS decides left/right placement. */}
                <div className="PrivacyPolicy__icon-col">
                  <div className="PrivacyPolicy__icon-ring">
                    <PolicyIcon name={section.icon} />
                  </div>
                </div>

                <span className="PrivacyPolicy__row-divider" aria-hidden="true" />

                <div className="PrivacyPolicy__content-col">
                  <h2 className="PrivacyPolicy__title">{section.title}</h2>
                  <p className="PrivacyPolicy__lead">{section.lead}</p>

                  {section.items.length > 0 && (
                    <ul className="PrivacyPolicy__items">
                      {section.items.map((item, idx) => (
                        <li className="PrivacyPolicy__item" key={idx}>
                          <CheckBulletIcon />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <aside
          className="PrivacyPolicy__cta-banner"
          aria-label="Contact for privacy questions"
        >
          <div className="PrivacyPolicy__cta-copy">
            <h2 className="PrivacyPolicy__cta-title">Have Any Questions?</h2>
            <p className="PrivacyPolicy__cta-text">
              Feel free to contact us. We are here to help!
            </p>
          </div>

          <span className="PrivacyPolicy__cta-divider" aria-hidden="true" />

          <Link to="/contact" className="PrivacyPolicy__cta-button">
            <svg
              className="PrivacyPolicy__cta-mail"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            <span>Contact Us</span>
            <span className="PrivacyPolicy__cta-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </aside>
      </div>
    </section>
  );
};

export default PrivacyPolicy;