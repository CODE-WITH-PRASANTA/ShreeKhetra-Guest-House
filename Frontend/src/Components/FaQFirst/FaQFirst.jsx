import React, { useEffect, useRef, useState } from "react";
import "./FaQFirst.css";

const FAQ_IMAGE =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-3.webp";

const faqItems = [
  {
    question: "What time is check-in and check-out at Srikshetra Residency?",
    answer:
      "Check-in is from 12:00 PM (noon), and check-out is until 11:00 AM. Early check-in or late check-out for darshan or train schedules is available upon request, subject to room availability.",
  },
  {
    question: "How far is the guest house from Shree Jagannath Temple and Puri Sea Beach?",
    answer:
      "Srikshetra Residency is conveniently located in the heart of Puri, Odisha—just a short distance from both Shree Jagannath Temple and Puri Sea Beach, making it ideal for pilgrims and family beach vacations.",
  },
  {
    question: "Do you offer low-price rooms and budget family stays in Puri?",
    answer:
      "Yes! We offer clean, comfortable, and budget-friendly accommodation in Puri, including low-price Puri guest house options, stays under ₹1,000, and spacious family rooms near the beach.",
  },
  {
    question: "How can I book a room or modify my reservation?",
    answer:
      "You can easily complete your guest house booking in Puri online through our website or call our 24/7 front desk at +91 77356 82314 for instant assistance, group bookings, or date changes.",
  },
];

const FaqFirst = () => {
  const [activeIndex, setActiveIndex] = useState(1);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("faq-first-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const toggleFAQ = (index) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="faq-first" ref={sectionRef}>
      <div className="faq-first-container">
        {/* LEFT IMAGE SECTION */}
        <div className="faq-first-visual">
          <div className="faq-first-image">
            <img
              src={FAQ_IMAGE}
              alt="Srikshetra Residency - Best guest house in Puri near Jagannath Temple and sea beach"
              loading="lazy"
            />
            <div className="faq-first-image-overlay"></div>
          </div>

          {/* FLOATING ROOM SERVICE CARD */}
          <div className="faq-first-service-card">
            <div className="faq-first-card-heading">
              24/7 Puri Guest Care
            </div>

            <span className="faq-first-card-line"></span>

            <div className="faq-first-service-list">
              <div className="faq-first-service-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9" />
                </svg>
                <span>Near Temple &amp; Beach</span>
              </div>

              <div className="faq-first-service-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3 21V8l9-5 9 5v13M8 21v-7h8v7M7 9h2m6 0h2M7 12h2m6 0h2" />
                </svg>
                <span>Family Suites</span>
              </div>

              <div className="faq-first-service-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3 11.5 12 4l9 7.5M5 10v11h14V10M10 21v-7h4v7" />
                </svg>
                <span>Budget Rooms</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT FAQ SECTION */}
        <div className="faq-first-content">
          <div className="faq-first-heading">
            <div className="faq-first-decoration">
              <span></span>
              <div className="faq-first-ornament">❧</div>
              <span></span>
            </div>

            <p className="faq-first-subtitle">
              SRIKSHETRA RESIDENCY · QUICK ANSWERS
            </p>

            <h2>Everything You Need to Know About Your Stay in Puri</h2>
          </div>

          {/* ACCORDION */}
          <div className="faq-first-accordion">
            {faqItems.map((item, index) => (
              <div
                className={`faq-first-item ${
                  activeIndex === index ? "faq-first-item-active" : ""
                }`}
                key={index}
              >
                <button
                  className="faq-first-question"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={activeIndex === index}
                >
                  <span>{item.question}</span>

                  <svg
                    className="faq-first-chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path d="m5 9 7 7 7-7" />
                  </svg>
                </button>

                <div
                  className={`faq-first-answer-wrapper ${
                    activeIndex === index ? "faq-first-answer-open" : ""
                  }`}
                >
                  <div className="faq-first-answer">{item.answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqFirst;