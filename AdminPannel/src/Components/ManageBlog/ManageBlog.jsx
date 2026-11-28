import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  CalendarDays,
  FolderOpen,
  FileText,
  CheckCircle2,
  FileClock,
  Newspaper,
  X,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  AlertCircle,
  ChevronDown,
  Check,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./ManageBlog.css";

const PAGE_SIZE = 6;

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

/* ---------- Small components ---------- */

const StatCard = ({ icon: Icon, label, value, tone, index }) => (
  <div className={`mb-stat mb-stat--${tone}`} style={{ "--i": index }}>
    <div className="mb-stat-icon">
      <Icon size={20} />
    </div>
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </div>
);

const BlogCard = ({ blog, index, onEdit, onDelete, onToggle }) => {
  const coverUrl = blog.coverImage ? `${API_BASE}${blog.coverImage}` : "";
  return (
    <article className="mb-item" style={{ "--i": index }}>
      <div className="mb-item-media">
        {coverUrl ? (
          <img src={coverUrl} alt={blog.title} loading="lazy" />
        ) : (
          <div className="mb-item-noimg">
            <ImageOff size={26} />
          </div>
        )}
        <span className={`mb-badge mb-badge--${blog.status}`}>
          {blog.status === "published" ? "Published" : "Draft"}
        </span>
        {blog.category && <span className="mb-item-cat">{blog.category}</span>}
      </div>

      <div className="mb-item-body">
        <h3 title={blog.title}>{blog.title}</h3>
        <p>{blog.excerpt}</p>
        <div className="mb-item-meta">
          <span>
            <CalendarDays size={14} /> {fmtDate(blog.publishDate || blog.createdAt)}
          </span>
          <span>
            <Eye size={14} /> {(blog.views || 0).toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      <div className="mb-item-actions">
        <button type="button" className="mb-icon-btn" onClick={() => onToggle(blog._id)} title={blog.status === "published" ? "Move to draft" : "Publish"}>
          {blog.status === "published" ? <EyeOff size={16} /> : <CheckCircle2 size={16} />}
          <span>{blog.status === "published" ? "Unpublish" : "Publish"}</span>
        </button>
        <button type="button" className="mb-icon-btn mb-icon-btn--edit" onClick={() => onEdit(blog)} title="Edit">
          <Pencil size={16} /> <span>Edit</span>
        </button>
        <button type="button" className="mb-icon-btn mb-icon-btn--delete" onClick={() => onDelete(blog)} title="Delete">
          <Trash2 size={16} /> <span>Delete</span>
        </button>
      </div>
    </article>
  );
};

/**
 * Custom dropdown (replaces the native <select>) – lives inside this file.
 *
 * Props
 *  value        current value
 *  onChange     (newValue) => void
 *  options      ["A","B"]  or  [{ value, label }]
 *  placeholder  text when nothing is selected
 *  icon         a lucide-react icon component (optional)
 *  invalid      shows a red border
 *  className    extra class for width / spacing
 */
const Dropdown = ({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  icon: Icon,
  invalid = false,
  className = "",
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const panelRef = useRef(null);

  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const selectedIndex = items.findIndex((o) => o.value === value);
  const selected = items[selectedIndex];
  const isOpen = open && !closing;

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 160); // matches the close animation time
  }, []);

  const openMenu = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (item) => {
    onChange?.(item.value);
    close();
  };

  // close when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [isOpen, close]);

  // keep the highlighted option visible while using the keyboard
  useEffect(() => {
    if (!isOpen || active < 0) return;
    panelRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, isOpen]);

  const onKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActive((a) => (a + 1) % items.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActive((a) => (a - 1 + items.length) % items.length);
        break;
      case "Home":
        if (isOpen) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (isOpen) { e.preventDefault(); setActive(items.length - 1); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!isOpen) openMenu();
        else if (active >= 0) choose(items[active]);
        break;
      case "Escape":
        if (isOpen) { e.preventDefault(); close(); }
        break;
      case "Tab":
        if (isOpen) close();
        break;
      default:
    }
  };

  return (
    <div ref={rootRef} className={`mb-dd ${isOpen ? "is-open" : ""} ${className}`}>
      <button
        type="button"
        className={`mb-dd-trigger ${invalid ? "is-invalid" : ""}`}
        onClick={() => (isOpen ? close() : openMenu())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        {Icon && <Icon size={18} className="mb-dd-icon" />}
        <span className={`mb-dd-value ${selected ? "" : "is-placeholder"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={18} className="mb-dd-chevron" />
      </button>

      {open && (
        <ul ref={panelRef} className={`mb-dd-panel ${closing ? "is-closing" : ""}`} role="listbox">
          {items.map((item, i) => (
            <li
              key={item.value}
              data-i={i}
              role="option"
              aria-selected={item.value === value}
              className={`mb-dd-option ${item.value === value ? "is-selected" : ""} ${i === active ? "is-active" : ""}`}
              style={{ "--i": Math.min(i, 9) }}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
            >
              <span className="mb-dd-option-label">{item.label}</span>
              {item.value === value && <Check size={16} className="mb-dd-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};


const Modal = ({ children, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="mb-overlay" onMouseDown={onClose}>
      <div className="mb-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
};

const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  return (
    <div className={`mb-toast mb-toast--${toast.type}`} role="status">
      {toast.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
};

/* ---------- Main component ---------- */

const ManageBlog = () => {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const [animKey, setAnimKey] = useState(0); // re-plays card animation on filter change

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/blogs`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load blogs");
      setBlogs(Array.isArray(data.blogs) ? data.blogs : []);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not load blogs." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
    fetch(`${API_BASE}/api/categories`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.categories)) {
          setCategories(d.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, [fetchBlogs]);

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((b) => b.status === "published").length,
      draft: blogs.filter((b) => b.status === "draft").length,
      views: blogs.reduce((s, b) => s + (b.views || 0), 0),
    }),
    [blogs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter(
      (b) =>
        (category === "all" || b.category === category) &&
        (status === "all" || b.status === status) &&
        (!q || b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q))
    );
  }, [blogs, query, category, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
    setAnimKey((k) => k + 1);
  };

  const pick = (setter) => (v) => {
    setter(v);
    setPage(1);
    setAnimKey((k) => k + 1);
  };

  const goPage = (p) => {
    setPage(p);
    setAnimKey((k) => k + 1);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setPage(1);
    setAnimKey((k) => k + 1);
  };

  /* ---- actions ---- */
  const toggleStatus = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/blogs/${id}/status`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");

      setBlogs((prev) => prev.map((b) => (b._id === id ? data.blog : b)));
      setToast({ type: "success", message: data.message });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update status." });
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`${API_BASE}/api/blogs/${deleting._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete blog");

      setBlogs((prev) => prev.filter((b) => b._id !== deleting._id));
      setToast({ type: "success", message: "Blog deleted." });
      setDeleting(null);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not delete blog." });
    }
  };

  return (
    <div className="mb-page">
      {/* Banner */}
      <div className="mb-banner">
        <div className="mb-banner-icon">
          <Newspaper size={26} />
        </div>
        <div className="mb-banner-text">
          <h2>Manage Blogs</h2>
          <p>Edit, publish or remove blogs of Srikhetra Guest House</p>
        </div>
        <button type="button" className="mb-btn mb-btn--white" onClick={() => navigate("/admin/blog/posting")}>
          <Plus size={18} /> Add Blog
        </button>
      </div>

      {/* Stats */}
      <div className="mb-stats">
        <StatCard index={0} icon={FileText} label="Total Blogs" value={stats.total} tone="blue" />
        <StatCard index={1} icon={CheckCircle2} label="Published" value={stats.published} tone="green" />
        <StatCard index={2} icon={FileClock} label="Drafts" value={stats.draft} tone="amber" />
        <StatCard index={3} icon={Eye} label="Total Views" value={stats.views.toLocaleString("en-IN")} tone="violet" />
      </div>

      {/* Toolbar */}
      <div className="mb-toolbar">
        <div className="mb-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={changeFilter(setQuery)}
            placeholder="Search blogs by title or summary..."
          />
          {query && (
            <button type="button" onClick={() => { setQuery(""); setPage(1); }} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <Dropdown
          className="mb-filter"
          icon={FolderOpen}
          value={category}
          onChange={pick(setCategory)}
          options={[{ value: "all", label: "All categories" }, ...categories]}
        />

        <Dropdown
          className="mb-filter"
          icon={CheckCircle2}
          value={status}
          onChange={pick(setStatus)}
          options={[
            { value: "all", label: "All status" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
          ]}
        />

        <div className="mb-view-toggle">
          <button type="button" className={view === "grid" ? "is-active" : ""} onClick={() => { setView("grid"); setAnimKey((k) => k + 1); }} aria-label="Grid view">
            <LayoutGrid size={18} />
          </button>
          <button type="button" className={view === "list" ? "is-active" : ""} onClick={() => { setView("list"); setAnimKey((k) => k + 1); }} aria-label="List view">
            <List size={18} />
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="mb-empty">
          <div className="mb-empty-icon">
            <Newspaper size={30} />
          </div>
          <h3>Loading blogs...</h3>
          <p>Fetching latest posts from the database.</p>
        </div>
      ) : visible.length ? (
        <div key={animKey} className={`mb-list mb-list--${view}`}>
          {visible.map((b, i) => (
            <BlogCard
              key={b._id}
              blog={b}
              index={i}
              onEdit={(x) => navigate(`/admin/blog/posting?id=${x._id}`)}
              onDelete={setDeleting}
              onToggle={toggleStatus}
            />
          ))}
        </div>
      ) : (
        <div className="mb-empty">
          <div className="mb-empty-icon">
            <Newspaper size={30} />
          </div>
          <h3>No blogs found</h3>
          <p>Try a different search or add a new blog.</p>
          <div className="mb-empty-actions">
            <button type="button" className="mb-btn mb-btn--outline" onClick={clearFilters}>
              Clear filters
            </button>
            <button type="button" className="mb-btn mb-btn--primary" onClick={() => navigate("/admin/blog/posting")}>
              <Plus size={16} /> Add Blog
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      {filtered.length > PAGE_SIZE && (
        <div className="mb-pager">
          <span>
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="mb-pager-btns">
            <button type="button" disabled={current === 1} onClick={() => goPage(current - 1)} aria-label="Previous page">
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={p === current ? "is-active" : ""} onClick={() => goPage(p)}>
                {p}
              </button>
            ))}
            <button type="button" disabled={current === totalPages} onClick={() => goPage(current + 1)} aria-label="Next page">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Delete modal */}
      {deleting && (
        <Modal onClose={() => setDeleting(null)}>
          <div className="mb-modal-body mb-confirm">
            <div className="mb-confirm-icon">
              <AlertTriangle size={28} />
            </div>
            <h3>Delete this blog?</h3>
            <p>
              “{deleting.title}” will be removed permanently. This cannot be undone.
            </p>
            <div className="mb-modal-foot mb-modal-foot--center">
              <button type="button" className="mb-btn mb-btn--outline" onClick={() => setDeleting(null)}>
                Keep blog
              </button>
              <button type="button" className="mb-btn mb-btn--danger" onClick={confirmDelete}>
                <Trash2 size={16} /> Delete blog
              </button>
            </div>
          </div>
        </Modal>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default ManageBlog;