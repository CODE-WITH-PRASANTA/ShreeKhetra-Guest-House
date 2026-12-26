import React, { useEffect, useRef, useState } from "react";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./HomepageEighth.css";

const SLOT_CLASSES = [
  "gallery-item-one",
  "gallery-item-two",
  "gallery-item-three",
  "gallery-item-four",
  "gallery-item-five",
  "gallery-item-six",
];

const HomepageEighth = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  // Fetch gallery photos from database
  useEffect(() => {
    let cancelled = false;

    const fetchGallery = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/gallery`, {
          cache: "no-store",
        });
        const data = await res.json();
        const photos = Array.isArray(data.photos) ? data.photos : [];
        if (!cancelled && res.ok) {
          setGalleryImages(
            photos.slice(0, 6).map((p, index) => ({
              id: p._id || index,
              image: resolveMediaUrl(p.image),
              title: p.title || "Gallery Photo",
              category: p.category || "Gallery",
              className: SLOT_CLASSES[index % SLOT_CLASSES.length],
            }))
          );
        } else if (!cancelled) {
          setGalleryImages([]);
        }
      } catch {
        if (!cancelled) setGalleryImages([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  // Reveal gallery when it enters the screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Shared navigation helpers
  const showNext = () => {
    setSelectedImage((current) => {
      if (!current) return current;
      const index = galleryImages.findIndex((i) => i.id === current.id);
      return galleryImages[(index + 1) % galleryImages.length];
    });
  };

  const showPrevious = () => {
    setSelectedImage((current) => {
      if (!current) return current;
      const index = galleryImages.findIndex((i) => i.id === current.id);
      return galleryImages[
        (index - 1 + galleryImages.length) % galleryImages.length
      ];
    });
  };

  // Keyboard controls: Escape, Left, Right
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedImage(null);
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage, galleryImages]);

  // Stop the page scrolling behind the lightbox
  useEffect(() => {
    if (!selectedImage) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [selectedImage]);

  const selectedIndex = selectedImage
    ? galleryImages.findIndex((item) => item.id === selectedImage.id)
    : 0;

  return (
    <section
      className={`homepage-gallery ${visible ? "gallery-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="gallery-container">
        {/* GALLERY HEADER */}
        <div className="gallery-header">
          <div className="gallery-heading">
            <div className="gallery-ornament">
              <span>✦</span>
              <i></i>
              <span>❧</span>
              <i></i>
              <span>✦</span>
            </div>

            <p className="gallery-subtitle">GALLERY PHOTOS</p>

            <h2>Our Modern Spaces</h2>
          </div>

          <div className="gallery-description">
            <p>
              Take a visual tour of our beautifully designed rooms,
              serene amenities, and stylish modern home interiors.
              Every detail is crafted to offer you the ultimate in
              comfort and elegance.
            </p>
          </div>
        </div>

        {/* GALLERY GRID */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>
            Loading gallery photos...
          </p>
        ) : galleryImages.length === 0 ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>
            No gallery photos available right now.
          </p>
        ) : (
        <div className="gallery-grid">
          {galleryImages.map((item, index) => (
            <div
              className={`gallery-item ${item.className}`}
              key={item.id}
              style={{ "--gallery-delay": `${index * 120}ms` }}
              onClick={() => setSelectedImage(item)}
              role="button"
              tabIndex={0}
              aria-label={`Open ${item.title}`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedImage(item);
                }
              }}
            >
              <img src={item.image} alt={item.title} loading="lazy" />

              <span className="gallery-chip">{item.category}</span>

              <div className="gallery-image-overlay">
                <div className="gallery-image-info">
                  <h3>{item.title}</h3>
                  <span className="gallery-line"></span>
                </div>

                <div className="gallery-zoom-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                    <path d="M11 8v6M8 11h6" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}

        {/* IMAGE LIGHTBOX */}
        {selectedImage && (
          <div
            className="gallery-lightbox"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="gallery-lightbox-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
            >
              ×
            </button>

            <button
              className="gallery-lightbox-prev"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
            >
              &#10094;
            </button>

            <div
              className="gallery-lightbox-content"
              key={selectedImage.id}
              onClick={(event) => event.stopPropagation()}
            >
              <img src={selectedImage.image} alt={selectedImage.title} />

              <div className="gallery-lightbox-caption">
                <span>{selectedImage.category}</span>
                <h3>{selectedImage.title}</h3>
                <p>
                  {selectedIndex + 1} / {galleryImages.length}
                </p>
              </div>
            </div>

            <button
              className="gallery-lightbox-next"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
            >
              &#10095;
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default HomepageEighth;