import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquareText,
  Search,
  Trash2,
  Star,
  BedDouble,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./RoomReviews.css";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const RoomReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/room-reviews`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load room reviews.");
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (err) {
      showToast("error", err.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleStatus = async (review) => {
    const nextStatus = review.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`${API_BASE}/api/room-reviews/${review._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");

      setReviews((prev) =>
        prev.map((item) => (item._id === review._id ? data.review : item))
      );
      showToast(
        "success",
        nextStatus === "published"
          ? "Review published to room page."
          : "Review moved back to draft."
      );
    } catch (err) {
      showToast("error", err.message || "Could not update status.");
    }
  };

  const handleDelete = async (review) => {
    const confirmed = window.confirm(
      `Delete review by "${review.name}"?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/room-reviews/${review._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete review.");

      setReviews((prev) => prev.filter((item) => item._id !== review._id));
      showToast("success", "Review deleted.");
    } catch (err) {
      showToast("error", err.message || "Could not delete review.");
    }
  };

  const counts = useMemo(() => {
    const draft = reviews.filter((r) => r.status !== "published").length;
    const published = reviews.filter((r) => r.status === "published").length;
    return { all: reviews.length, draft, published };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((r) => {
      const statusOk = filterStatus === "all" || r.status === filterStatus;
      const roomName = (r.roomId?.title || r.roomTitle || "").toLowerCase();
      const queryOk =
        !q ||
        (r.name || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.comment || "").toLowerCase().includes(q) ||
        roomName.includes(q);
      return statusOk && queryOk;
    });
  }, [reviews, filterStatus, query]);

  return (
    <div className="rr-page">
      {toast && (
        <div className={`rr-toast ${toast.type}`} role="status">
          {toast.type === "success" ? (
            <CheckCircle2 size={17} />
          ) : (
            <AlertCircle size={17} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="rr-header">
        <div className="rr-header-left">
          <div className="rr-header-icon">
            <MessageSquareText size={24} />
          </div>
          <div>
            <h2>Room Customer Reviews</h2>
            <p>
              Approve draft guest reviews before they appear on individual room pages.
            </p>
          </div>
        </div>

        <div className="rr-tabs">
          <button
            type="button"
            className={filterStatus === "all" ? "is-active" : ""}
            onClick={() => setFilterStatus("all")}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            className={filterStatus === "draft" ? "is-active" : ""}
            onClick={() => setFilterStatus("draft")}
          >
            Draft ({counts.draft})
          </button>
          <button
            type="button"
            className={filterStatus === "published" ? "is-active" : ""}
            onClick={() => setFilterStatus("published")}
          >
            Published ({counts.published})
          </button>
        </div>
      </div>

      <div className="rr-toolbar">
        <div className="rr-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by guest, email, room or review..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="rr-empty">Loading customer reviews...</div>
      ) : filtered.length === 0 ? (
        <div className="rr-empty">
          <MessageSquareText size={28} />
          <p>No room reviews found.</p>
        </div>
      ) : (
        <div className="rr-tableWrap">
          <table className="rr-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rev, index) => {
                const isPub = rev.status === "published";
                const roomName = rev.roomId?.title || rev.roomTitle || "Room";
                const initial = (rev.name || "G").trim().charAt(0).toUpperCase();

                return (
                  <tr
                    key={rev._id}
                    className={isPub ? "is-published" : "is-draft"}
                  >
                    <td data-label="#">{index + 1}</td>

                    <td data-label="Guest">
                      <div className="rr-guestCell">
                        <span className="rr-avatar">{initial}</span>
                        <div className="rr-guestMeta">
                          <strong>{rev.name}</strong>
                          <small>{rev.email}</small>
                        </div>
                      </div>
                    </td>

                    <td data-label="Room">
                      <span className="rr-room-chip">
                        <BedDouble size={13} /> {roomName}
                      </span>
                    </td>

                    <td data-label="Rating">
                      <span
                        className="rr-stars"
                        aria-label={`${rev.rating} stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            fill={i < rev.rating ? "#f59e0b" : "none"}
                            color={i < rev.rating ? "#f59e0b" : "#cbd5e1"}
                          />
                        ))}
                      </span>
                    </td>

                    <td data-label="Review" className="rr-commentCell">
                      {rev.comment}
                    </td>

                    <td data-label="Date" className="rr-dateCell">
                      {formatDate(rev.createdAt)}
                    </td>

                    <td data-label="Status">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPub}
                        className={`rr-toggle ${isPub ? "is-on" : ""}`}
                        onClick={() => handleToggleStatus(rev)}
                      >
                        <span className="rr-toggle-knob" />
                        <span className="rr-toggle-text">
                          {isPub ? "Published" : "Draft"}
                        </span>
                      </button>
                    </td>

                    <td data-label="Action">
                      <button
                        type="button"
                        className="rr-delete-btn"
                        onClick={() => handleDelete(rev)}
                        title="Delete review"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RoomReviews;
