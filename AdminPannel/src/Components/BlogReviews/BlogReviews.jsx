import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  MessageSquareText,
  CheckCircle2,
  FileClock,
  Search,
  Trash2,
  BookOpen,
  AlertCircle,
  X,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./BlogReviews.css";

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const BlogReviews = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/blogs/comments/all`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load comments.");
      setComments(Array.isArray(data.comments) ? data.comments : []);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not load blog reviews." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const stats = useMemo(
    () => ({
      total: comments.length,
      published: comments.filter((c) => c.status === "published").length,
      draft: comments.filter((c) => c.status !== "published").length,
    }),
    [comments]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return comments.filter((c) => {
      const matchStatus =
        statusFilter === "all" || (c.status || "draft") === statusFilter;
      const matchQ =
        !q ||
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.message || "").toLowerCase().includes(q) ||
        (c.blogTitle || "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [comments, query, statusFilter]);

  const toggleStatus = async (c) => {
    const nextStatus = c.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(
        `${API_BASE}/api/blogs/${c.blogId}/comments/${c._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");

      setComments((prev) =>
        prev.map((item) =>
          item._id === c._id && item.blogId === c.blogId
            ? data.comment
            : item
        )
      );
      setToast({ type: "success", message: data.message });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update status." });
    }
  };

  const handleDelete = async (c) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/blogs/${c.blogId}/comments/${c._id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete comment.");

      setComments((prev) =>
        prev.filter((item) => !(item._id === c._id && item.blogId === c.blogId))
      );
      setToast({ type: "success", message: "Comment deleted." });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not delete comment." });
    }
  };

  return (
    <div className="br-page">
      <div className="br-banner">
        <div className="br-banner-icon">
          <MessageSquareText size={24} />
        </div>
        <div>
          <h2>Blog Reviews &amp; Comments</h2>
          <p>
            Approve and publish reader comments so they appear on their
            respective blog posts
          </p>
        </div>
      </div>

      <div className="br-stats">
        <div className="br-stat br-stat--blue">
          <div className="br-stat-icon">
            <MessageSquareText size={20} />
          </div>
          <div>
            <strong>{stats.total}</strong>
            <span>Total Comments</span>
          </div>
        </div>

        <div className="br-stat br-stat--green">
          <div className="br-stat-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <strong>{stats.published}</strong>
            <span>Published</span>
          </div>
        </div>

        <div className="br-stat br-stat--amber">
          <div className="br-stat-icon">
            <FileClock size={20} />
          </div>
          <div>
            <strong>{stats.draft}</strong>
            <span>Draft / Pending</span>
          </div>
        </div>
      </div>

      <div className="br-toolbar">
        <div className="br-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by guest name, email, comment or blog title..."
          />
        </div>

        <select
          className="br-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All status</option>
          <option value="draft">Draft / Pending</option>
          <option value="published">Published</option>
        </select>
      </div>

      {loading ? (
        <div className="br-empty">Loading blog comments...</div>
      ) : filtered.length === 0 ? (
        <div className="br-empty">No blog comments found.</div>
      ) : (
        <div className="br-list">
          {filtered.map((c) => {
            const isPublished = c.status === "published";
            return (
              <article
                key={`${c.blogId}-${c._id}`}
                className={`br-card br-card--${isPublished ? "published" : "draft"}`}
              >
                <div className="br-user">
                  <span className="br-avatar">
                    {(c.name || "G").charAt(0).toUpperCase()}
                  </span>
                  <div className="br-user-meta">
                    <h4>{c.name}</h4>
                    <span>
                      {c.email} · {fmtDate(c.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="br-message" title={c.message}>
                  {c.message}
                </p>

                <span className="br-blog-pill">
                  <BookOpen size={13} /> {c.blogTitle}
                </span>

                <label className={`br-switch ${isPublished ? "is-on" : ""}`}>
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={() => toggleStatus(c)}
                  />
                  <span className="br-switch-track" aria-hidden="true">
                    <span className="br-switch-thumb" />
                  </span>
                  <span className="br-switch-label">
                    {isPublished ? "Published" : "Draft"}
                  </span>
                </label>

                <button
                  type="button"
                  className="br-del"
                  onClick={() => handleDelete(c)}
                  title="Delete comment"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </article>
            );
          })}
        </div>
      )}

      {toast && (
        <div className={`br-toast br-toast--${toast.type}`} role="status">
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            style={{ background: "transparent", border: 0, color: "#fff", cursor: "pointer" }}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

export default BlogReviews;
