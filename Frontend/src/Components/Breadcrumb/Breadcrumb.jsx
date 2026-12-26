import React from "react";
import { Link } from "react-router-dom";
import { FaHome, FaChevronRight } from "react-icons/fa";

import "./Breadcrumb.css";

const BREADCRUMB_IMAGE =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/breadcrumb.webp";

const Breadcrumb = ({
  title = "About Us",
  subtitle = "Discover comfort and luxury near Shree Jagannath Temple.",
  items = [],
  activeLabel = "",
}) => {
  const breadcrumbItems = [
    { label: "Home", path: "/" },
    ...items,
    { label: activeLabel || title, path: null },
  ];

  return (
    <section
      className="hotel-breadcrumb"
      style={{
        backgroundImage: `url(${BREADCRUMB_IMAGE})`,
      }}
    >
      {/* Dark Background Overlay */}
      <div className="hotel-breadcrumb-overlay"></div>

      {/* Breadcrumb Content */}
      <div className="hotel-breadcrumb-content">

        <span className="hotel-breadcrumb-tag">
          <span className="breadcrumb-tag-line"></span>
          SHRIKSHETRA RESIDENCY
          <span className="breadcrumb-tag-line"></span>
        </span>

        <h1>{title}</h1>

        <div className="hotel-breadcrumb-line">
          <span></span>
          <span className="hotel-breadcrumb-diamond">◆</span>
          <span></span>
        </div>

        <p>{subtitle}</p>

        {/* Breadcrumb Navigation */}
        <nav className="hotel-breadcrumb-nav">
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={`${item.label}-${index}`}>

              {index !== 0 && (
                <FaChevronRight className="hotel-breadcrumb-arrow" />
              )}

              {item.path ? (
                <Link
                  to={item.path}
                  className="hotel-breadcrumb-link"
                >
                  {index === 0 && <FaHome />}
                  {item.label}
                </Link>
              ) : (
                <span className="hotel-breadcrumb-active">
                  {item.label}
                </span>
              )}

            </React.Fragment>
          ))}
        </nav>

      </div>

      {/* Bottom Decorative Border */}
      <div className="hotel-breadcrumb-bottom"></div>

    </section>
  );
};

export default Breadcrumb;