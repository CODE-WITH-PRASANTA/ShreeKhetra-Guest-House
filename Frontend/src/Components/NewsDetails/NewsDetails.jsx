import React, { useEffect, useMemo, useRef, useState } from "react";
import { API_BASE } from "../../config/api";
import "./NewsDetails.css";

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

const renderContentBlocks = (content = "") => {
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return (
      <div
        className="news-content"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith("## ")) {
      return (
        <h2 key={idx} className="news-section-title">
          {block.replace(/^##\s+/, "")}
        </h2>
      );
    }

    const lines = block.split("\n");
    if (lines.every((l) => l.trim().startsWith("- "))) {
      return (
        <ol key={idx} className="news-number-list">
          {lines.map((l, i) => (
            <li key={i}>{l.trim().replace(/^-\s+/, "")}</li>
          ))}
        </ol>
      );
    }

    return (
      <div key={idx} className="news-content">
        <p>{block}</p>
      </div>
    );
  });
};

const NewsDetails = ({ blogs = [], selectedBlog = null, onSelectBlog }) => {
  const pageRef = useRef(null);
  const [keyword, setKeyword] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [activeTag, setActiveTag] = useState("");

  const categories = useMemo(
    () => [...new Set(blogs.map((b) => b.category).filter(Boolean))],
    [blogs]
  );

  const popularTags = useMemo(
    () => [...new Set(blogs.flatMap((b) => b.tags || []).filter(Boolean))],
    [blogs]
  );

  const recentPosts = useMemo(() => blogs.slice(0, 3), [blogs]);

  useEffect(() => {
    const elements = pageRef.current?.querySelectorAll(".news-reveal");
    if (!elements) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("news-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [selectedBlog?._id]);

  if (!selectedBlog) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    const article = document.querySelector(".news-article");
    if (article) {
      const text = article.innerText.toLowerCase();
      if (!text.includes(keyword.toLowerCase())) {
        alert("No matching content found in this article.");
      } else {
        article.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const commentCount = String(selectedBlog.comments?.length || 0).padStart(
    2,
    "0"
  );
  const coverUrl = selectedBlog.coverImage
    ? `${API_BASE}${selectedBlog.coverImage}`
    : "";

  return (
    <section className="news-details-page" id="news-article" ref={pageRef}>
      <div className="news-details-container">
        {/* LEFT SIDE - COMPLETE ARTICLE */}
        <main className="news-article">
          {coverUrl && (
            <div className="news-featured-image news-reveal news-visible">
              <img src={coverUrl} alt={selectedBlog.title} />
              <div className="news-image-overlay"></div>
              <span className="news-image-label">
                {selectedBlog.category || "HOTEL JOURNAL"}
              </span>
            </div>
          )}

          {/* ARTICLE META */}
          <div className="news-meta news-reveal news-visible">
            <span>
              <i>♟</i> {selectedBlog.author || "By Admin"}
            </span>
            <b></b>
            <span>
              <i>♙</i> {selectedBlog.category || "General"}
            </span>
            <b></b>
            <span>
              <i>●</i> ({commentCount}) Comments
            </span>
          </div>

          {/* ARTICLE TITLE */}
          <h1 className="news-main-title news-reveal news-visible">
            {selectedBlog.title}
          </h1>

          {/* ARTICLE EXCERPT */}
          {selectedBlog.excerpt && (
            <blockquote className="news-quote news-reveal news-visible">
              <p>{selectedBlog.excerpt}</p>
              <div className="news-quote-author">
                <span></span>
                <cite>
                  {formatDate(
                    selectedBlog.publishDate || selectedBlog.createdAt
                  )}
                </cite>
              </div>
            </blockquote>
          )}

          {/* ARTICLE CONTENT */}
          <div className="news-reveal news-visible">
            {renderContentBlocks(selectedBlog.content)}
          </div>

          {/* ARTICLE FOOTER */}
          <div className="news-article-footer news-reveal news-visible">
            <div className="news-article-tags">
              <strong>Tag:</strong>
              {(selectedBlog.tags || []).map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={
                    activeTag === tag ? "news-tag active" : "news-tag"
                  }
                  onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="news-share">
              <strong>Share:</strong>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
              >
                X
              </a>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>
              <a
                href="https://www.pinterest.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Pinterest"
              >
                p
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>
        </main>

        {/* RIGHT SIDE - SIDEBAR */}
        <aside className="news-sidebar">
          {/* SEARCH */}
          <div className="news-sidebar-box news-search-box news-reveal news-visible">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Enter Keyword"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />

              <button type="submit" aria-label="Search">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="16"
                  height="16"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" />
                </svg>
              </button>
            </form>
          </div>

          {/* CATEGORIES */}
          {categories.length > 0 && (
            <div className="news-sidebar-box news-category-box news-reveal news-visible">
              <h3>Category</h3>
              <div className="news-category-list">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={
                      activeCategory === category
                        ? "news-category-button active"
                        : "news-category-button"
                    }
                    onClick={() =>
                      setActiveCategory(
                        activeCategory === category ? "" : category
                      )
                    }
                  >
                    <span>{category}</span>
                    <span className="news-category-arrow">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* RECENT POSTS */}
          {recentPosts.length > 0 && (
            <div className="news-sidebar-box news-recent-box news-reveal news-visible">
              <h3>Recent Posts</h3>
              <div className="news-recent-list">
                {recentPosts.map((post) => (
                  <a
                    href={`?blog=${post._id}`}
                    className="news-recent-item"
                    key={post._id}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectBlog?.(post);
                    }}
                  >
                    {post.coverImage && (
                      <div className="news-recent-image">
                        <img
                          src={`${API_BASE}${post.coverImage}`}
                          alt={post.title}
                        />
                      </div>
                    )}

                    <div className="news-recent-info">
                      <span>
                        {formatDate(post.publishDate || post.createdAt)}
                      </span>
                      <h4>{post.title}</h4>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* POPULAR TAGS */}
          {popularTags.length > 0 && (
            <div className="news-sidebar-box news-popular-box news-reveal news-visible">
              <h3>Popular Tags</h3>
              <div className="news-popular-tags">
                {popularTags.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    className={
                      activeTag === tag
                        ? "news-popular-tag active"
                        : "news-popular-tag"
                    }
                    onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};

export default NewsDetails;
