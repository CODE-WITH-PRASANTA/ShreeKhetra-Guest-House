import React from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../../config/api";
import "./NewsSidebar.css";

const NewsSidebar = ({ blogs = [], loading = false }) => {
  return (
    <section className="news-sidebar-section">
      <div className="news-sidebar-container">
        <div className="news-sidebar-posts">
          {loading ? (
            <div className="news-sidebar-empty" style={{ gridColumn: "1 / -1" }}>
              <span>✦</span>
              <h3>Loading Articles...</h3>
              <p>Fetching the latest stories from ShreeKhetra Guest House.</p>
            </div>
          ) : blogs.length > 0 ? (
            blogs.map((post, index) => {
              const imageUrl = post.coverImage
                ? `${API_BASE}${post.coverImage}`
                : "";
              const publishedCount = (post.comments || []).filter(
                (c) => c.status === "published"
              ).length;
              const commentCount = String(publishedCount).padStart(2, "0");
              const postPath = `/news/${post.slug || post._id}`;

              return (
                <article
                  className="news-sidebar-card"
                  key={post._id}
                  style={{ "--card-index": index }}
                >
                  {imageUrl && (
                    <Link
                      to={postPath}
                      className="news-sidebar-image-wrap"
                      style={{ display: "block" }}
                    >
                      <img
                        src={imageUrl}
                        alt={post.title}
                        className="news-sidebar-main-image"
                        loading={index < 3 ? "eager" : "lazy"}
                      />
                      <div className="news-sidebar-image-overlay" />
                    </Link>
                  )}

                  <div className="news-sidebar-card-content">
                    <div className="news-sidebar-meta">
                      <span>
                        <svg viewBox="0 0 24 24">
                          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0Z" />
                        </svg>
                        {post.author || "By Admin"}
                      </span>

                      <i />

                      <span>
                        <svg viewBox="0 0 24 24">
                          <circle cx="12" cy="8" r="3.5" />
                          <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                        </svg>
                        {post.category || "General"}
                      </span>

                      <i />

                      <span>
                        <svg viewBox="0 0 24 24">
                          <path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-4.3A8.5 8.5 0 1 1 21 11.5Z" />
                        </svg>
                        ({commentCount}) Comments
                      </span>
                    </div>

                    <h2 className="news-sidebar-card-title">
                      <Link
                        to={postPath}
                        style={{ color: "inherit", textDecoration: "none" }}
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="news-sidebar-description">{post.excerpt}</p>

                    <Link to={postPath} className="news-sidebar-read-more">
                      Read More
                      <span>→</span>
                    </Link>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="news-sidebar-empty" style={{ gridColumn: "1 / -1" }}>
              <span>✦</span>
              <h3>No Articles Found</h3>
              <p>No blog posts have been published yet.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default NewsSidebar;
