import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Star,
  MessagesSquare,
  Clock,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Reply,
  Trash2,
  BedDouble,
  CalendarDays,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  AlertTriangle,
  AlertCircle,
  Save,
  Quote,
  CheckCheck,
  Plus,
} from "lucide-react";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./ReviewManagement.css";

const STATUS = { pending: "Pending", approved: "Approved", hidden: "Hidden" };
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest rating" },
  { value: "lowest", label: "Lowest rating" },
];
const PAGE_SIZE = 4;
const LONG_TEXT = 150;

const fmt = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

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
    <div ref={rootRef} className={`rv-dd ${isOpen ? "is-open" : ""} ${className}`}>
      <button
        type="button"
        className={`rv-dd-trigger ${invalid ? "is-invalid" : ""}`}
        onClick={() => (isOpen ? close() : openMenu())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        {Icon && <Icon size={18} className="rv-dd-icon" />}
        <span className={`rv-dd-value ${selected ? "" : "is-placeholder"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={18} className="rv-dd-chevron" />
      </button>

      {open && (
        <ul ref={panelRef} className={`rv-dd-panel ${closing ? "is-closing" : ""}`} role="listbox">
          {items.map((item, i) => (
            <li
              key={item.value}
              data-i={i}
              role="option"
              aria-selected={item.value === value}
              className={`rv-dd-option ${item.value === value ? "is-selected" : ""} ${i === active ? "is-active" : ""}`}
              style={{ "--i": Math.min(i, 9) }}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
            >
              <span className="rv-dd-option-label">{item.label}</span>
              {item.value === value && <Check size={16} className="rv-dd-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ---------- Small components ---------- */

/**
 * Star rating – supports half stars (e.g. 4.5).
 * Each star is filled by 0, 50 or 100 % depending on the rating.
 */
const Stars = ({ rating, size = 16 }) => (
  <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const fill = Math.max(0, Math.min(1, rating - i)); // 0, 0.5 or 1
      return (
        <span key={i} className="rv-star" style={{ "--s": i, width: size, height: size }}>
          <Star size={size} className="rv-star-bg" />
          {fill > 0 && (
            <span className="rv-star-fg" style={{ width: `${fill * 100}%` }}>
              <Star size={size} fill="currentColor" />
            </span>
          )}
        </span>
      );
    })}
  </span>
);

const StatCard = ({ icon: Icon, label, value, tone, index }) => (
  <div className={`rv-stat rv-stat--${tone}`} style={{ "--i": index }}>
    <div className="rv-stat-icon">
      <Icon size={20} />
    </div>
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </div>
);

const Modal = ({ children, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="rv-overlay" onMouseDown={onClose}>
      <div className="rv-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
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
    <div className={`rv-toast rv-toast--${toast.type}`} role="status">
      {toast.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
};

const ReviewCard = ({ r, index, onStatus, onFeature, onReply, onDelete }) => {
  const [open, setOpen] = useState(false);
  const long = r.comment.length > LONG_TEXT;

  return (
    <article className={`rv-card rv-card--${r.status}`} style={{ "--i": index }}>
      {r.featured && (
        <span className="rv-ribbon">
          <Award size={14} /> Featured
        </span>
      )}

      <header className="rv-card-head">
        <span className="rv-avatar">{r.name.charAt(0)}</span>
        <div className="rv-who">
          <strong>{r.name}</strong>
          <div className="rv-meta">
            <span>
              <BedDouble size={13} /> {r.room}
            </span>
            <span>
              <CalendarDays size={13} /> {fmt(r.date)}
            </span>
          </div>
        </div>
        <div className="rv-side">
          <Stars rating={r.rating} />
          <span className={`rv-badge rv-badge--${r.status}`}>{STATUS[r.status]}</span>
        </div>
      </header>

      <div className="rv-body">
        <Quote size={18} className="rv-quote" />
        <div>
          <p className={`rv-text ${open || !long ? "is-open" : ""}`}>{r.comment}</p>
          {long && (
            <button type="button" className="rv-more" onClick={() => setOpen((v) => !v)}>
              {open ? "Show less" : "Read more"}
            </button>
          )}
        </div>
        {r.photo && <img className="rv-photo" src={resolveMediaUrl(r.photo)} alt="Guest photo" loading="lazy" />}
      </div>

      {r.reply && (
        <div className="rv-reply">
          <strong>
            <Reply size={14} /> Reply from Srikhetra Guest House
          </strong>
          <p>{r.reply}</p>
        </div>
      )}

      <footer className="rv-actions">
        <label
          className={`rv-switch ${r.status === "approved" ? "is-on" : ""}`}
          title={r.status === "approved" ? "Unpublish review" : "Publish review"}
        >
          <input
            type="checkbox"
            checked={r.status === "approved"}
            onChange={() =>
              onStatus(r._id, r.status === "approved" ? "hidden" : "approved")
            }
          />
          <span className="rv-switch-track" aria-hidden="true">
            <span className="rv-switch-thumb" />
          </span>
          <span className="rv-switch-label">
            {r.status === "approved" ? "Published" : "Unpublished"}
          </span>
        </label>
        {r.status === "approved" && (
          <button
            type="button"
            className={`rv-act rv-act--feature ${r.featured ? "is-on" : ""}`}
            onClick={() => onFeature(r._id)}
          >
            <Award size={15} /> {r.featured ? "Unfeature" : "Feature"}
          </button>
        )}
        <button type="button" className="rv-act" onClick={() => onReply(r)}>
          <Reply size={15} /> {r.reply ? "Edit reply" : "Reply"}
        </button>
        <button type="button" className="rv-act rv-act--danger rv-act--end" onClick={() => onDelete(r)} title="Delete review">
          <Trash2 size={15} />
        </button>
      </footer>
    </article>
  );
};

/* ---------- Main component ---------- */

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [rating, setRating] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [animKey, setAnimKey] = useState(0);
  const [replying, setReplying] = useState(null); // { id, name, text, had }
  const [deleting, setDeleting] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newReview, setNewReview] = useState({
    name: "",
    room: "",
    location: "",
    rating: "5",
    status: "approved",
    comment: "",
    photoFile: null,
  });
  const [toast, setToast] = useState(null);

  const replay = () => setAnimKey((k) => k + 1);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load reviews.");
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not load reviews." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg = total ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
    return {
      total,
      avg: avg.toFixed(1),
      // nearest half star, e.g. 4.4 -> 4.5, 4.2 -> 4
      avgStars: Math.round(avg * 2) / 2,
      pending: reviews.filter((r) => r.status === "pending").length,
      featured: reviews.filter((r) => r.featured).length,
      replied: reviews.filter((r) => r.reply).length,
      counts: [5, 4, 3, 2, 1].map((n) => reviews.filter((r) => r.rating === n).length),
    };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = reviews.filter(
      (r) =>
        (rating === "all" || r.rating === Number(rating)) &&
        (status === "all" || r.status === status) &&
        (!q || r.name.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q))
    );
    const sorters = {
      newest: (a, b) => b.date.localeCompare(a.date),
      oldest: (a, b) => a.date.localeCompare(b.date),
      highest: (a, b) => b.rating - a.rating,
      lowest: (a, b) => a.rating - b.rating,
    };
    return [...list].sort(sorters[sort]);
  }, [reviews, query, rating, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  /* ---- filters ---- */
  const pick = (setter) => (v) => {
    setter(v);
    setPage(1);
    replay();
  };
  const goPage = (p) => {
    setPage(p);
    replay();
  };
  const clearFilters = () => {
    setQuery("");
    setRating("all");
    setStatus("all");
    setSort("newest");
    setPage(1);
    replay();
  };
  const filtersActive = query || rating !== "all" || status !== "all";

  /* ---- actions ---- */
  const replaceReview = (updated) =>
    setReviews((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));

  const changeStatus = async (id, to) => {
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");

      replaceReview(data.review);
      const msg = {
        approved: "Review approved and published.",
        hidden: "Review hidden from the website.",
        pending: "Review moved to pending.",
      };
      setToast({ type: "success", message: msg[to] });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update status." });
    }
  };

  const toggleFeature = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${id}/feature`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update feature.");

      replaceReview(data.review);
      setToast({ type: "success", message: data.message });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update feature." });
    }
  };

  const approveAll = async () => {
    if (!stats.pending) {
      setToast({ type: "error", message: "No pending reviews to approve." });
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/reviews/approve-all`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to approve reviews.");

      setReviews((prev) =>
        prev.map((r) => (r.status === "pending" ? { ...r, status: "approved" } : r))
      );
      setToast({ type: "success", message: data.message });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not approve reviews." });
    }
  };

  const saveReply = async (e) => {
    e.preventDefault();
    const text = replying.text.trim();
    if (!text) {
      setToast({ type: "error", message: "Please write a reply first." });
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${replying.id}/reply`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save reply.");

      replaceReview(data.review);
      setToast({ type: "success", message: "Reply saved." });
      setReplying(null);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not save reply." });
    }
  };

  const removeReply = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${replying.id}/reply`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove reply.");

      replaceReview(data.review);
      setToast({ type: "success", message: "Reply removed." });
      setReplying(null);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not remove reply." });
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete review.");

      setReviews((prev) => prev.filter((r) => r._id !== deleting._id));
      setToast({ type: "success", message: "Review deleted." });
      setDeleting(null);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not delete review." });
    }
  };

  const saveNewReview = async (e) => {
    e.preventDefault();
    if (!newReview.name.trim() || !newReview.comment.trim()) {
      setToast({ type: "error", message: "Guest name and comment are required." });
      return;
    }

    const fd = new FormData();
    fd.append("name", newReview.name.trim());
    fd.append("room", newReview.room.trim() || "Guest Stay");
    fd.append("location", newReview.location.trim());
    fd.append("rating", newReview.rating);
    fd.append("status", newReview.status);
    fd.append("comment", newReview.comment.trim());
    if (newReview.photoFile) fd.append("image", newReview.photoFile);

    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save review.");

      setReviews((prev) => [data.review, ...prev]);
      setToast({ type: "success", message: "Review added successfully." });
      setAdding(false);
      setNewReview({
        name: "",
        room: "",
        location: "",
        rating: "5",
        status: "approved",
        comment: "",
        photoFile: null,
      });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not save review." });
    }
  };

  const starsLabel = (n) => `${n} ${n === 1 ? "star" : "stars"}`;

  return (
    <div className="rv-page">
      {/* Banner */}
      <div className="rv-banner">
        <div className="rv-banner-icon">
          <MessagesSquare size={26} />
        </div>
        <div className="rv-banner-text">
          <h2>Review Management</h2>
          <p>Approve, reply to and feature guest reviews of Srikhetra Guest House</p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="rv-btn rv-btn--white" onClick={() => setAdding(true)}>
            <Plus size={18} /> Add Review
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="rv-stats">
        <StatCard index={0} icon={MessagesSquare} label="Total reviews" value={stats.total} tone="blue" />
        <StatCard index={1} icon={Star} label="Average rating" value={stats.avg} tone="amber" />
        <StatCard index={2} icon={Clock} label="Waiting for approval" value={stats.pending} tone="violet" />
        <StatCard index={3} icon={Award} label="Featured" value={stats.featured} tone="green" />
      </div>

      {/* Toolbar */}
      <div className="rv-toolbar">
        <div className="rv-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => pick(setQuery)(e.target.value)}
            placeholder="Search by guest name or review text..."
          />
          {query && (
            <button type="button" onClick={() => pick(setQuery)("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <Dropdown
          className="rv-filter"
          icon={Star}
          value={rating}
          onChange={pick(setRating)}
          ariaLabel="Filter by rating"
          options={[
            { value: "all", label: "All ratings" },
            ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: starsLabel(n) })),
          ]}
        />
        <Dropdown
          className="rv-filter"
          icon={Filter}
          value={status}
          onChange={pick(setStatus)}
          ariaLabel="Filter by status"
          options={[
            { value: "all", label: "All status" },
            ...Object.entries(STATUS).map(([value, label]) => ({ value, label })),
          ]}
        />
        <Dropdown
          className="rv-filter"
          icon={ArrowUpDown}
          value={sort}
          onChange={pick(setSort)}
          ariaLabel="Sort reviews"
          options={SORTS}
        />
      </div>

      <div className="rv-layout">
        {/* Reviews */}
        <section className="rv-results">
          <div className="rv-resultline">
            <h3>Guest reviews</h3>
            <span>
              {filtered.length} {filtered.length === 1 ? "review" : "reviews"}
            </span>
            {filtersActive && (
              <button type="button" className="rv-clear" onClick={clearFilters}>
                <X size={14} /> Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="rv-empty">
              <div className="rv-empty-icon">
                <MessagesSquare size={30} />
              </div>
              <h3>Loading reviews...</h3>
              <p>Fetching guest reviews from the database.</p>
            </div>
          ) : visible.length ? (
            <div key={animKey} className="rv-list">
              {visible.map((r, i) => (
                <ReviewCard
                  key={r._id}
                  r={r}
                  index={i}
                  onStatus={changeStatus}
                  onFeature={toggleFeature}
                  onReply={(x) => setReplying({ id: x._id, name: x.name, text: x.reply || "", had: !!x.reply })}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          ) : (
            <div className="rv-empty">
              <div className="rv-empty-icon">
                <MessagesSquare size={30} />
              </div>
              <h3>No reviews found</h3>
              <p>Try a different search or filter.</p>
              <button type="button" className="rv-btn rv-btn--primary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {filtered.length > PAGE_SIZE && (
            <div className="rv-pager">
              <span>
                Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="rv-pager-btns">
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
        </section>
      </div>

      {/* Add Review modal */}
      {adding && (
        <Modal onClose={() => setAdding(false)}>
          <form onSubmit={saveNewReview}>
            <div className="rv-modal-head">
              <h3>
                <Plus size={18} /> Add Guest Review
              </h3>
              <button type="button" onClick={() => setAdding(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="rv-modal-body" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <label>
                Guest Name *
                <input
                  type="text"
                  value={newReview.name}
                  onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                  placeholder="e.g. Ananya Panda"
                  required
                />
              </label>
              <label>
                Room / Role
                <input
                  type="text"
                  value={newReview.room}
                  onChange={(e) => setNewReview({ ...newReview, room: e.target.value })}
                  placeholder="e.g. Deluxe AC Double Room"
                />
              </label>
              <label>
                Location
                <input
                  type="text"
                  value={newReview.location}
                  onChange={(e) => setNewReview({ ...newReview, location: e.target.value })}
                  placeholder="e.g. Bhubaneswar, Odisha"
                />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label>
                  Rating
                  <select
                    value={newReview.rating}
                    onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </label>
                <label>
                  Status
                  <select
                    value={newReview.status}
                    onChange={(e) => setNewReview({ ...newReview, status: e.target.value })}
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </label>
              </div>
              <label>
                Guest Photo (optional)
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewReview({ ...newReview, photoFile: e.target.files?.[0] || null })}
                />
              </label>
              <label>
                Review Comment *
                <textarea
                  rows={4}
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Write the guest review..."
                  required
                />
              </label>
            </div>
            <div className="rv-modal-foot">
              <button type="button" className="rv-btn rv-btn--outline" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button type="submit" className="rv-btn rv-btn--primary">
                <Save size={16} /> Save Review
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reply modal */}
      {replying && (
        <Modal onClose={() => setReplying(null)}>
          <form onSubmit={saveReply}>
            <div className="rv-modal-head">
              <h3>
                <Reply size={18} /> Reply to {replying.name}
              </h3>
              <button type="button" onClick={() => setReplying(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="rv-modal-body">
              <label>
                Your reply (shown publicly under the review)
                <textarea
                  rows={5}
                  maxLength={300}
                  autoFocus
                  value={replying.text}
                  onChange={(e) => setReplying({ ...replying, text: e.target.value })}
                  placeholder="Thank the guest and answer their feedback..."
                />
              </label>
              <span className="rv-counter">{replying.text.length}/300</span>
            </div>
            <div className="rv-modal-foot">
              {replying.had && (
                <button type="button" className="rv-btn rv-btn--ghost" onClick={removeReply}>
                  <Trash2 size={16} /> Remove reply
                </button>
              )}
              <button type="button" className="rv-btn rv-btn--outline" onClick={() => setReplying(null)}>
                Cancel
              </button>
              <button type="submit" className="rv-btn rv-btn--primary">
                <Save size={16} /> Save reply
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete modal */}
      {deleting && (
        <Modal onClose={() => setDeleting(null)}>
          <div className="rv-modal-body rv-confirm">
            <div className="rv-confirm-icon">
              <AlertTriangle size={28} />
            </div>
            <h3>Delete this review?</h3>
            <p>The review by {deleting.name} will be removed permanently. This cannot be undone.</p>
            <div className="rv-modal-foot rv-modal-foot--center">
              <button type="button" className="rv-btn rv-btn--outline" onClick={() => setDeleting(null)}>
                Keep review
              </button>
              <button type="button" className="rv-btn rv-btn--danger" onClick={confirmDelete}>
                <Trash2 size={16} /> Delete review
              </button>
            </div>
          </div>
        </Modal>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default ReviewManagement;