import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./TermAndCondition.css";

const HOTEL_NAME = "Srikshetra Residency";

/* ⚠️ Replace these with your real contact details */
const CONTACT = {
  phone: "+91-123-456-7890",
  phoneHref: "tel:+911234567890",
  email: "info@srikshetraresidency.com",
  location: "Puri, Odisha",
};

const termsSections = [
  {
    id: "agreement",
    icon: "agreement",
    title: "Agreement",
    paragraphs: [
      `By accessing and using the ${HOTEL_NAME} website, you agree to be bound by these Terms & Conditions.`,
      "If you do not agree with any part of these terms, please do not use our website or services.",
    ],
  },
  {
    id: "bookings",
    icon: "bookings",
    title: "Bookings & Reservations",
    paragraphs: [
      "All bookings are subject to availability and confirmation. Once your booking is confirmed, you will receive a confirmation message or email. We reserve the right to refuse or cancel any booking at our discretion.",
    ],
  },
  {
    id: "payments",
    icon: "payments",
    title: "Payments",
    paragraphs: [
      "Payments must be made in full at the time of booking. We accept secure and reliable payment methods as displayed on our website. Your payment information is encrypted and protected.",
    ],
  },
  {
    id: "cancellations",
    icon: "cancellations",
    title: "Cancellations & Refunds",
    paragraphs: [
      "Cancellation policies may vary depending on the room type and booking terms. Please check our cancellation policy at the time of booking. Refunds, if applicable, will be processed as per our policy.",
    ],
  },
  {
    id: "guest",
    icon: "guests",
    title: "Guest Responsibilities",
    paragraphs: [
      "Guests are responsible for maintaining the property, following house rules, and not causing any damage to the hotel property. Any damages may result in additional charges.",
    ],
  },
  {
    id: "liability",
    icon: "liability",
    title: "Limitation of Liability",
    paragraphs: [
      `${HOTEL_NAME} will not be liable for any indirect, incidental, or consequential damages arising from the use of our website or services, including but not limited to loss of data, profits, or business opportunities.`,
    ],
  },
  {
    id: "changes",
    icon: "changes",
    title: "Changes to Terms",
    paragraphs: [
      "We reserve the right to update or modify these Terms & Conditions at any time without prior notice. Continued use of the website after changes means you accept the new terms.",
    ],
  },
  {
    id: "contact",
    icon: "contact",
    title: "Contact Us",
    paragraphs: [
      "If you have any questions about these Terms & Conditions, please contact us at:",
    ],
    showContact: true,
  },
];

/* ---------------- Icons ---------------- */

const TermIcon = ({ name }) => {
  switch (name) {
    case "agreement":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M13 6H29L37 14V39C37 40.7 35.7 42 34 42H13C11.3 42 10 40.7 10 39V9C10 7.3 11.3 6 13 6Z"
            fill="#ffffff"
            stroke="#12303f"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M29 6V14H37" stroke="#12303f" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M15 20H24M15 26H22M15 32H20" stroke="#12303f" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M33 25L40 27.8V32.6C40 36.6 37.4 39.6 33 41C28.6 39.6 26 36.6 26 32.6V27.8L33 25Z"
            fill="#0b7a9a"
            stroke="#fff8ee"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M29.8 33L32 35.2L36.4 30.6" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "bookings":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="7" y="10" width="30" height="29" rx="4" fill="#ffffff" stroke="#12303f" strokeWidth="2.4" />
          <path d="M7 19H37" stroke="#12303f" strokeWidth="2.4" />
          <path d="M15 6V13M29 6V13" stroke="#12303f" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="14" cy="25" r="1.7" fill="#12303f" />
          <circle cx="22" cy="25" r="1.7" fill="#12303f" />
          <circle cx="30" cy="25" r="1.7" fill="#12303f" />
          <circle cx="14" cy="32" r="1.7" fill="#12303f" />
          <circle cx="22" cy="32" r="1.7" fill="#12303f" />
          <circle cx="35" cy="34" r="8" fill="#0b7a9a" stroke="#fff8ee" strokeWidth="2" />
          <path d="M35 29.5V34L38 36" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "payments":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="5" y="11" width="35" height="24" rx="4" fill="#ffffff" stroke="#12303f" strokeWidth="2.4" />
          <rect x="5" y="17" width="35" height="6" fill="#12303f" />
          <path d="M10 29H20M10 33H15" stroke="#0b7a9a" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M35 27L42 29.8V34.6C42 38.6 39.4 41.6 35 43C30.6 41.6 28 38.6 28 34.6V29.8L35 27Z"
            fill="#0b7a9a"
            stroke="#fff8ee"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M31.8 35L34 37.2L38.4 32.6" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "cancellations":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="7" y="10" width="30" height="29" rx="4" fill="#ffffff" stroke="#12303f" strokeWidth="2.4" />
          <path d="M7 19H37" stroke="#12303f" strokeWidth="2.4" />
          <path d="M15 6V13M29 6V13" stroke="#12303f" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="14" cy="25" r="1.7" fill="#12303f" />
          <circle cx="22" cy="25" r="1.7" fill="#12303f" />
          <circle cx="14" cy="32" r="1.7" fill="#12303f" />
          <circle cx="35" cy="34" r="8" fill="#12303f" stroke="#fff8ee" strokeWidth="2" />
          <path d="M31.8 30.8L38.2 37.2M38.2 30.8L31.8 37.2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "guests":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="15" r="6" fill="#12303f" />
          <path d="M13 38C13 31.5 17.8 27.5 24 27.5C30.2 27.5 35 31.5 35 38V39H13V38Z" fill="#12303f" />
          <circle cx="10.5" cy="20" r="4.4" fill="#0b7a9a" />
          <path d="M2.5 37C2.5 32 6 29.2 10.5 29.2C12 29.2 13.3 29.5 14.4 30L12.4 37H2.5Z" fill="#0b7a9a" />
          <circle cx="37.5" cy="20" r="4.4" fill="#0b7a9a" />
          <path d="M45.5 37C45.5 32 42 29.2 37.5 29.2C36 29.2 34.7 29.5 33.6 30L35.6 37H45.5Z" fill="#0b7a9a" />
        </svg>
      );

    case "liability":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 5L38 10.8V22.6C38 31.8 32.2 38.8 24 42C15.8 38.8 10 31.8 10 22.6V10.8L24 5Z"
            fill="#12303f"
            stroke="#12303f"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 10L33.5 14V22.4C33.5 28.6 29.6 33.6 24 36C18.4 33.6 14.5 28.6 14.5 22.4V14L24 10Z"
            fill="#0b7a9a"
          />
          <path d="M19.2 23L22.6 26.4L29 19.6" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "changes":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M10 22C10.8 15 16.6 9.5 24 9.5C28.2 9.5 31.9 11.3 34.5 14.2" stroke="#0b7a9a" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M35 6.5V15H26.5" stroke="#0b7a9a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 26C37.2 33 31.4 38.5 24 38.5C19.8 38.5 16.1 36.7 13.5 33.8" stroke="#12303f" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M13 41.5V33H21.5" stroke="#12303f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "contact":
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="11" width="36" height="26" rx="4.5" fill="#12303f" />
          <path d="M8.5 15L24 27L39.5 15" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

const LotusIcon = () => (
  <svg viewBox="0 0 48 44" fill="none" aria-hidden="true">
    <g fill="#f3c777" fillOpacity="0.55" stroke="#d9a441" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M24 6C28.4 12.5 28.4 21 24 30C19.6 21 19.6 12.5 24 6Z" />
      <path d="M24 6C28.4 12.5 28.4 21 24 30C19.6 21 19.6 12.5 24 6Z" transform="rotate(-32 24 32)" />
      <path d="M24 6C28.4 12.5 28.4 21 24 30C19.6 21 19.6 12.5 24 6Z" transform="rotate(32 24 32)" />
      <path d="M24 6C28.4 12.5 28.4 21 24 30C19.6 21 19.6 12.5 24 6Z" transform="rotate(-64 24 32)" />
      <path d="M24 6C28.4 12.5 28.4 21 24 30C19.6 21 19.6 12.5 24 6Z" transform="rotate(64 24 32)" />
    </g>
    <path d="M6 36C14 40 34 40 42 36" stroke="#d9a441" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.2A7 7 0 0 1 19 9.8C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.8" r="2.4" />
  </svg>
);

/* ---------------- Component ---------------- */

const TermAndCondition = () => {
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
      className={`TermAndCondition ${visible ? "TermAndCondition--visible" : ""}`}
      ref={sectionRef}
      aria-labelledby="TermAndCondition-heading"
    >
      <div className="TermAndCondition__container">
        <header className="TermAndCondition__header">
          <span className="TermAndCondition__eyebrow">SRIKSHETRA RESIDENCY · PURI</span>
          <h1 id="TermAndCondition-heading" className="TermAndCondition__main-title">
            Terms &amp; Conditions
          </h1>
        </header>

        <div className="TermAndCondition__list">
          {termsSections.map((section, index) => (
            <article
              className="TermAndCondition__row"
              key={section.id}
              style={{ "--TermAndCondition-delay": `${index * 70}ms` }}
            >
              <div className="TermAndCondition__icon-col">
                <div className="TermAndCondition__icon-ring">
                  <TermIcon name={section.icon} />
                </div>
              </div>

              <span className="TermAndCondition__row-divider" aria-hidden="true" />

              <div className="TermAndCondition__content-col">
                <h2 className="TermAndCondition__title">{section.title}</h2>

                {section.paragraphs.map((text, i) => (
                  <p className="TermAndCondition__text" key={i}>
                    {text}
                  </p>
                ))}

                {section.showContact && (
                  <ul className="TermAndCondition__contact-list">
                    <li className="TermAndCondition__contact-item">
                      <PhoneIcon />
                      <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                    </li>
                    <li className="TermAndCondition__contact-item">
                      <MailIcon />
                      <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                    </li>
                    <li className="TermAndCondition__contact-item">
                      <PinIcon />
                      <span>{CONTACT.location}</span>
                    </li>
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>

        <aside
          className="TermAndCondition__cta-banner"
          aria-label="Book your stay"
        >
          <span className="TermAndCondition__lotus TermAndCondition__lotus--left">
            <LotusIcon />
          </span>

          <div className="TermAndCondition__cta-copy">
            <h2 className="TermAndCondition__cta-title">
              Thank you for choosing {HOTEL_NAME}!
            </h2>
            <p className="TermAndCondition__cta-text">
              We look forward to making your stay memorable.
            </p>
          </div>

          <span className="TermAndCondition__cta-divider" aria-hidden="true" />

          <Link to="/rooms" className="TermAndCondition__cta-button">
            <span>Book Your Stay</span>
            <span className="TermAndCondition__cta-arrow" aria-hidden="true">
              →
            </span>
          </Link>

          <span className="TermAndCondition__lotus TermAndCondition__lotus--right">
            <LotusIcon />
          </span>
        </aside>
      </div>
    </section>
  );
};

export default TermAndCondition;