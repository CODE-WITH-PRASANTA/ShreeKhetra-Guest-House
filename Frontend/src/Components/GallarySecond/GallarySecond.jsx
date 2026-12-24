import React from "react";
import { resolveMediaUrl } from "../../config/api";
import "./GallarySecond.css";

const InstagramIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="25"
    height="25"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

const GallarySecond = ({ photos = [] }) => {
  if (!photos.length) return null;

  const duplicatedImages = [...photos, ...photos];

  return (
    <section className="GallarySecond-section">
      <div className="GallarySecond-heading">
        <span className="GallarySecond-line"></span>

        <h2>Follow Instagram</h2>

        <span className="GallarySecond-line"></span>
      </div>

      <div className="GallarySecond-slider">
        <div className="GallarySecond-track">
          {duplicatedImages.map((item, index) => (
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="GallarySecond-card"
              key={`${item._id}-${index}`}
              aria-label={`View ${item.title} on Instagram`}
            >
              <img
                src={resolveMediaUrl(item.image)}
                alt={item.title}
                loading="lazy"
              />

              <div className="GallarySecond-overlay">
                <div className="GallarySecond-instagram">
                  <InstagramIcon />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GallarySecond;
