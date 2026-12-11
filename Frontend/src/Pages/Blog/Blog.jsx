import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import NewsDetailsComment from "../../Components/NewsDetailsComment/NewsDetailsComment";
import { API_BASE } from "../../config/api";
import "./Blog.css";

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

const Blog = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [allBlogs, setAllBlogs] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    let cancelled = false;

    const loadBlog = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const [detailRes, listRes] = await Promise.all([
          fetch(`${API_BASE}/api/blogs/${slug}?view=true`),
          fetch(`${API_BASE}/api/blogs?status=published`),
        ]);

        const detailData = await detailRes.json();
        const listData = await listRes.json();

        if (cancelled) return;

        if (!detailRes.ok || !detailData.blog) {
          setNotFound(true);
          setBlog(null);
        } else {
          setBlog(detailData.blog);
          setAllBlogs(Array.isArray(listData.blogs) ? listData.blogs : []);
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBlog();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const categories = useMemo(
    () => [...new Set(allBlogs.map((b) => b.category).filter(Boolean))],
    [allBlogs]
  );

  const popularTags = useMemo(
    () => [...new Set(allBlogs.flatMap((b) => b.tags || []).filter(Boolean))],
    [allBlogs]
  );

  const recentPosts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allBlogs
      .filter((b) => {
        const matchQ =
          !q ||
          (b.title || "").toLowerCase().includes(q) ||
          (b.excerpt || "").toLowerCase().includes(q);
        const matchCat = !activeCategory || b.category === activeCategory;
        const matchTag = !activeTag || (b.tags || []).includes(activeTag);
        return matchQ && matchCat && matchTag;
      })
      .slice(0, 4);
  }, [allBlogs, keyword, activeCategory, activeTag]);

  const handleCommentAdded = (_blogId, updatedComments) => {
    setBlog((prev) => (prev ? { ...prev, comments: updatedComments } : prev));
  };

  if (loading) {
    return (
      <section className="blog-detail-page">
        <div className="blog-detail-shell">
          <div className="blog-detail-state">
            <h2>Loading Story...</h2>
            <p>Fetching article from ShreeKhetra Guest House.</p>
          </div>
        </div>
      </section>
    );
  }

  if (notFound || !blog) {
    return (
      <section className="blog-detail-page">
        <div className="blog-detail-shell">
          <div className="blog-detail-state">
            <h2>Article Not Found</h2>
            <p>The blog post you are looking for does not exist or was removed.</p>
            <Link to="/news" className="blog-detail-back">
              ← Back to News &amp; Blog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const coverUrl = blog.coverImage ? `${API_BASE}${blog.coverImage}` : "";
  const isHtml = /<[a-z][\s\S]*>/i.test(blog.content || "");

  return (
    <>
      <Breadcrumb
        title={blog.title}
        subtitle={
          blog.category
            ? `${blog.category} · ShreeKhetra Guest House`
            : "Stories & updates from ShreeKhetra Guest House."
        }
        items={[{ label: "News", path: "/news" }]}
        activeLabel={blog.slug || slug}
      />

      <section className="blog-detail-page">
        <div className="blog-detail-shell">
          <div className="blog-detail-layout">
            <article className="blog-detail-card">
              <header className="blog-detail-header">
                {blog.category && (
                  <span className="blog-detail-cat">{blog.category}</span>
                )}

                <h1 className="blog-detail-title">{blog.title}</h1>

                <div className="blog-detail-meta">
                  <span>{blog.author || "By Admin"}</span>
                  <i className="blog-detail-dot" />
                  <span>{formatDate(blog.publishDate || blog.createdAt)}</span>
                  <i className="blog-detail-dot" />
                  <span>{blog.views || 0} Views</span>
                  <i className="blog-detail-dot" />
                  <span>
                    {(blog.comments || []).filter((c) => c.status === "published").length}{" "}
                    Comments
                  </span>
                </div>
              </header>

              {coverUrl && (
                <div className="blog-detail-cover">
                  <img src={coverUrl} alt={blog.title} />
                </div>
              )}

              {blog.excerpt && (
                <blockquote className="blog-detail-excerpt">
                  {blog.excerpt}
                </blockquote>
              )}

              {isHtml ? (
                <div
                  className="blog-detail-body"
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
              ) : (
                <div className="blog-detail-body">
                  {(blog.content || "")
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                </div>
              )}

              <footer className="blog-detail-footer">
                <div className="blog-detail-tags">
                  {(blog.tags || []).length > 0 && <strong>Tags:</strong>}
                  {(blog.tags || []).map((tag) => (
                    <span key={tag} className="blog-detail-tag">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="blog-detail-share">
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
              </footer>
            </article>

            {/* SIDEBAR ON INDIVIDUAL BLOG PAGE */}
            <aside className="blog-detail-sidebar">
              <div className="blog-sb-box">
                <form
                  className="blog-sb-search"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <input
                    type="search"
                    placeholder="Enter Keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    aria-label="Search posts"
                  />
                  <button type="submit" aria-label="Search">
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="10.8" cy="10.8" r="6.5" />
                      <path d="m16 16 5 5" />
                    </svg>
                  </button>
                </form>
              </div>

              {categories.length > 0 && (
                <div className="blog-sb-box">
                  <h3 className="blog-sb-title">Category</h3>
                  <div className="blog-sb-cats">
                    {categories.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        className={`blog-sb-cat ${
                          activeCategory === cat ? "active" : ""
                        }`}
                        onClick={() => {
                          setActiveCategory(activeCategory === cat ? "" : cat);
                          setActiveTag("");
                        }}
                      >
                        <span>{cat}</span>
                        <span>→</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recentPosts.length > 0 && (
                <div className="blog-sb-box">
                  <h3 className="blog-sb-title">Recent Posts</h3>
                  <div className="blog-sb-recent">
                    {recentPosts.map((item) => (
                      <Link
                        key={item._id}
                        to={`/news/${item.slug || item._id}`}
                        className="blog-sb-recent-item"
                      >
                        {item.coverImage && (
                          <img
                            src={`${API_BASE}${item.coverImage}`}
                            alt={item.title}
                            loading="lazy"
                          />
                        )}
                        <div>
                          <span>
                            {formatDate(item.publishDate || item.createdAt)}
                          </span>
                          <h4>{item.title}</h4>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {popularTags.length > 0 && (
                <div className="blog-sb-box">
                  <h3 className="blog-sb-title">Popular Tags</h3>
                  <div className="blog-sb-tags">
                    {popularTags.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className={`blog-sb-tag ${
                          activeTag === tag ? "active" : ""
                        }`}
                        onClick={() => {
                          setActiveTag(activeTag === tag ? "" : tag);
                          setActiveCategory("");
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      <NewsDetailsComment
        selectedBlog={blog}
        onCommentAdded={handleCommentAdded}
      />
    </>
  );
};

export default Blog;
