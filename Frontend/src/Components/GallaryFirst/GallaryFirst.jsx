import React, { useEffect, useRef, useState } from "react";
import { resolveMediaUrl } from "../../config/api";
import "./GallaryFirst.css";

const GallaryFirst = ({ photos = [], loading = false }) => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`GallaryFirst-section ${
        visible ? "GallaryFirst-visible" : ""
      }`}
      ref={sectionRef}
    >
      <div className="GallaryFirst-container">
        {/* Section Heading */}
        <div className="GallaryFirst-heading">
          <div className="GallaryFirst-heading-left">
            <div className="GallaryFirst-decoration">
              <span></span>
              <span className="GallaryFirst-ornament">❧</span>
              <span></span>
            </div>

            <p className="GallaryFirst-subtitle">GALLERY PHOTOS</p>

            <h2>Our Modern Spaces</h2>
          </div>

          <div className="GallaryFirst-heading-right">
            <p>
              Take a visual tour of our beautifully designed rooms, serene
              amenities, and stylish modern home interiors. Every detail is
              crafted to offer you the ultimate in comfort and elegance.
            </p>
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#777", padding: "40px 0" }}>
            Loading gallery photos...
          </p>
        ) : photos.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777", padding: "40px 0" }}>
            No gallery photos uploaded yet.
          </p>
        ) : (
          <div className="GallaryFirst-grid">
            {photos.map((item, index) => (
              <div
                className={`GallaryFirst-card GallaryFirst-card-${(index % 6) + 1}`}
                key={item._id}
                style={{ "--delay": `${index * 120}ms` }}
              >
                <img
                  src={resolveMediaUrl(item.image)}
                  alt={item.title}
                  loading="lazy"
                />

                <div className="GallaryFirst-overlay">
                  <div className="GallaryFirst-overlay-content">
                    <span className="GallaryFirst-overlay-line"></span>
                    <h3>{item.title}</h3>
                    <p>{item.category || item.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default GallaryFirst;
