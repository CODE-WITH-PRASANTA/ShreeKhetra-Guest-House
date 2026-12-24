import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./HomepageEleventh.css";

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

const UserIcon = () => (
  <svg viewBox="0 0 24 24" className="blog-meta-icon" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);

const CommentIcon = () => (
  <svg viewBox="0 0 24 24" className="blog-meta-icon" aria-hidden="true">
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
  </svg>
);

const BlogMeta = ({ post }) => {
  const publishedCount = (post.comments || []).filter(
    (c) => c.status === "published"
  ).length;
  const commentCount = String(publishedCount).padStart(2, "0");
  return (
    <div className="blog-meta">
      <span>
        <UserIcon /> {post.author || "By Admin"}
      </span>
      <span className="blog-separator"></span>
      <span>
        <CommentIcon /> ({commentCount}) Comments
      </span>
    </div>
  );
};

const HomepageEleventh = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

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
      { threshold: 0.15 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchLatestBlogs = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/blogs?status=published&limit=4`
        );
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.blogs)) {
          setBlogs(data.blogs);
        }
      } catch {
        if (!cancelled) setBlogs([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchLatestBlogs();
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredPost = blogs[0] || null;
  const sidePosts = blogs.slice(1, 4);

  return (
    <section
      className={`blog-section ${visible ? "blog-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="blog-inner">
        {/* Header */}
        <div className="blog-header">
          <div className="blog-ornament">
            <span>✦</span>
            <i></i>
            <span>❧</span>
            <i></i>
            <span>✦</span>
          </div>

          <p className="blog-tag">NEWS &amp; BLOG</p>

          <h2 className="blog-title">Check Our Latest Blog Post</h2>
        </div>

        {/* Main Grid */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            Loading latest blog posts...
          </p>
        ) : blogs.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            No blog posts published yet.
          </p>
        ) : (
          <div className="blog-container">
            {/* Featured post */}
            {featuredPost && (
              <article className="blog-main-card">
                <Link
                  to={`/news/${featuredPost.slug || featuredPost._id}`}
                  className="blog-image-wrapper large"
                >
                  {featuredPost.coverImage && (
                    <img
                      src={resolveMediaUrl(featuredPost.coverImage)}
                      alt={featuredPost.title}
                      loading="lazy"
                    />
                  )}
                  <span className="blog-date-badge">
                    {formatDate(
                      featuredPost.publishDate || featuredPost.createdAt
                    )}
                  </span>
                  <span className="blog-image-tint"></span>
                </Link>

                <div className="blog-content">
                  <BlogMeta post={featuredPost} />

                  <h3 className="blog-card-title">
                    <Link to={`/news/${featuredPost.slug || featuredPost._id}`}>
                      {featuredPost.title}
                    </Link>
                  </h3>

                  <Link
                    to={`/news/${featuredPost.slug || featuredPost._id}`}
                    className="blog-read-more"
                  >
                    <span>Read More</span>
                    <span className="blog-read-arrow">→</span>
                  </Link>
                </div>
              </article>
            )}

            {/* Side posts */}
            <div className="blog-sidebar-list">
              {sidePosts.map((post, index) => (
                <article
                  key={post._id}
                  className="blog-side-card"
                  style={{ "--blog-delay": `${(index + 1) * 140}ms` }}
                >
                  <Link
                    to={`/news/${post.slug || post._id}`}
                    className="blog-image-wrapper small"
                  >
                    {post.coverImage && (
                      <img
                        src={resolveMediaUrl(post.coverImage)}
                        alt={post.title}
                        loading="lazy"
                      />
                    )}
                    <span className="blog-date-badge">
                      {formatDate(post.publishDate || post.createdAt)}
                    </span>
                  </Link>

                  <div className="blog-content">
                    <BlogMeta post={post} />

                    <h4 className="blog-card-title small">
                      <Link to={`/news/${post.slug || post._id}`}>{post.title}</Link>
                    </h4>

                    <Link
                      to={`/news/${post.slug || post._id}`}
                      className="blog-read-more small"
                    >
                      <span>Read More</span>
                      <span className="blog-read-arrow">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* View all */}
        <div className="blog-footer">
          <Link to="/news" className="blog-all-button">
            <span className="blog-btn-text">VIEW ALL POSTS</span>
            <span className="blog-btn-arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomepageEleventh;
