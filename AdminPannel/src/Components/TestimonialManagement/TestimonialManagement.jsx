import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Quote,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Star,
  Eye,
} from "lucide-react";
import { API_BASE, resolveMediaUrl, isValidImageFile } from "../../config/api";
import "./TestimonialManagement.css";

const EMPTY_FORM = {
  name: "",
  role: "",
  message: "",
  rating: 5,
  isActive: true,
  imageFile: null,
  imagePreview: "",
};

const TestimonialManagement = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchTestimonials = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/testimonials`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.testimonials)) {
        setTestimonials(data.testimonials);
      } else {
        showToast("error", data.message || "Failed to load testimonials.");
      }
    } catch {
      showToast("error", "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  const stats = useMemo(() => {
    const active = testimonials.filter((t) => t.isActive !== false).length;
    const avg =
      testimonials.length > 0
        ? (
            testimonials.reduce((sum, t) => sum + (Number(t.rating) || 5), 0) /
            testimonials.length
          ).toFixed(1)
        : "0.0";
    return {
      total: testimonials.length,
      active,
      inactive: testimonials.length - active,
      avg,
    };
  }, [testimonials]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return testimonials.filter((t) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? t.isActive !== false : t.isActive === false);
      const matchesQuery =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.role || "").toLowerCase().includes(q) ||
        (t.message || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [testimonials, query, statusFilter]);

  const openAddModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditing(item);
    setForm({
      name: item.name || "",
      role: item.role || "",
      message: item.message || "",
      rating: Number(item.rating) || 5,
      isActive: item.isActive !== false,
      imageFile: null,
      imagePreview: resolveMediaUrl(item.image),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isValidImageFile(file)) {
      showToast("error", "Please select a valid image file.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.message.trim()) {
      showToast("error", "Client name, role/label, and feedback message are required.");
      return;
    }
    if (!editing && !form.imageFile) {
      showToast("error", "Please upload a client photo.");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("role", form.role.trim());
      fd.append("message", form.message.trim());
      fd.append("rating", String(form.rating));
      fd.append("isActive", String(form.isActive));
      if (form.imageFile) {
        fd.append("image", form.imageFile);
      }

      const url = editing
        ? `${API_BASE}/api/testimonials/${editing._id}`
        : `${API_BASE}/api/testimonials`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save testimonial.");
      }

      if (editing) {
        setTestimonials((prev) =>
          prev.map((t) => (t._id === data.testimonial._id ? data.testimonial : t))
        );
        showToast("success", "Testimonial updated successfully.");
      } else {
        setTestimonials((prev) => [data.testimonial, ...prev]);
        showToast("success", "Testimonial added successfully.");
      }

      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      showToast("error", err.message || "Could not save testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      const nextActive = item.isActive === false;
      const res = await fetch(`${API_BASE}/api/testimonials/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");
      setTestimonials((prev) =>
        prev.map((t) => (t._id === data.testimonial._id ? data.testimonial : t))
      );
      showToast(
        "success",
        `${item.name}'s feedback marked as ${nextActive ? "Active" : "Inactive"}.`
      );
    } catch (err) {
      showToast("error", err.message || "Status update failed.");
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`${API_BASE}/api/testimonials/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete.");
      setTestimonials((prev) => prev.filter((t) => t._id !== deleting._id));
      showToast("success", `Removed testimonial from ${deleting.name}.`);
      setDeleting(null);
    } catch (err) {
      showToast("error", err.message || "Delete failed.");
    }
  };

  return (
    <div className="tsm-page">
      {/* Banner */}
      <div className="tsm-banner">
        <div className="tsm-banner-left">
          <div className="tsm-banner-icon">
            <Quote size={26} />
          </div>
          <div>
            <h2>Testimonial Management</h2>
            <p>Manage client feedback displayed in "Check Our Client Feedback" on the About page</p>
          </div>
        </div>
        <button type="button" className="tsm-addBtn" onClick={openAddModal}>
          <Plus size={18} /> Add Testimonial
        </button>
      </div>

      {/* Stats */}
      <div className="tsm-stats">
        <div className="tsm-statCard">
          <span className="tsm-statIcon is-blue">
            <Quote size={20} />
          </span>
          <div>
            <strong>{stats.total}</strong>
            <span>Total Testimonials</span>
          </div>
        </div>
        <div className="tsm-statCard">
          <span className="tsm-statIcon is-green">
            <Eye size={20} />
          </span>
          <div>
            <strong>{stats.active}</strong>
            <span>Active on About Page</span>
          </div>
        </div>
        <div className="tsm-statCard">
          <span className="tsm-statIcon is-amber">
            <Star size={20} />
          </span>
          <div>
            <strong>{stats.avg} / 5</strong>
            <span>Average Rating</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="tsm-toolbar">
        <div className="tsm-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by client name, role, or feedback..."
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="tsm-filterPills">
          {[
            { key: "all", label: `All (${stats.total})` },
            { key: "active", label: `Active (${stats.active})` },
            { key: "inactive", label: `Hidden (${stats.inactive})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`tsm-filterPill ${statusFilter === tab.key ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="tsm-empty">
          <Quote size={34} />
          <h3>Loading testimonials...</h3>
          <p>Fetching client feedback from the database.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="tsm-empty">
          <Quote size={34} />
          <h3>No testimonials found</h3>
          <p>
            {testimonials.length === 0
              ? "Add your first client testimonial to show it on the About page."
              : "Try adjusting your search or filter."}
          </p>
          {testimonials.length === 0 && (
            <button type="button" className="tsm-primaryBtn" onClick={openAddModal}>
              <Plus size={16} /> Add Testimonial
            </button>
          )}
        </div>
      ) : (
        <div className="tsm-tableWrap">
          <table className="tsm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Rating</th>
                <th>Feedback</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => {
                const active = item.isActive !== false;
                const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));
                return (
                  <tr key={item._id}>
                    <td>
                      <span className="tsm-index">{idx + 1}</span>
                    </td>
                    <td>
                      <div className="tsm-clientCell">
                        <img
                          src={resolveMediaUrl(item.image)}
                          alt={item.name}
                          className="tsm-avatar"
                        />
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.role}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="tsm-stars" aria-label={`${rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < rating ? "is-filled" : "is-empty"}
                          />
                        ))}
                      </div>
                    </td>
                    <td>
                      <p className="tsm-msgPreview">{item.message}</p>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        className={`tsm-toggleWrap ${active ? "is-active" : "is-inactive"}`}
                        onClick={() => handleToggleActive(item)}
                        title="Click to toggle status"
                      >
                        <span className="tsm-toggleTrack">
                          <span className="tsm-toggleThumb" />
                        </span>
                        <span className="tsm-toggleLabel">
                          {active ? "Active" : "Inactive"}
                        </span>
                      </button>
                    </td>
                    <td>
                      <div className="tsm-actions">
                        <button
                          type="button"
                          className="tsm-iconBtn is-edit"
                          onClick={() => openEditModal(item)}
                          title="Edit testimonial"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="tsm-iconBtn is-delete"
                          onClick={() => setDeleting(item)}
                          title="Delete testimonial"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="tsm-overlay" onClick={closeModal}>
          <div className="tsm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tsm-modalHead">
              <h3>{editing ? "Edit Testimonial" : "Add Testimonial"}</h3>
              <button type="button" onClick={closeModal} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form className="tsm-form" onSubmit={handleSubmit}>
              <div className="tsm-uploadRow">
                <div className="tsm-previewBox">
                  {form.imagePreview ? (
                    <img src={form.imagePreview} alt="Client preview" />
                  ) : (
                    <Quote size={26} />
                  )}
                </div>
                <div className="tsm-uploadInfo">
                  <label className="tsm-uploadBtn">
                    <Upload size={15} />
                    <span>{form.imagePreview ? "Change Photo" : "Upload Client Photo *"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      hidden
                    />
                  </label>
                  <small>Square portrait photo recommended (JPG/PNG/WEBP, max 5MB)</small>
                </div>
              </div>

              <div className="tsm-grid2">
                <label className="tsm-field">
                  <span>Client Name *</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Brooklyn Simmons"
                    required
                  />
                </label>

                <label className="tsm-field">
                  <span>Guest Type / Role *</span>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Luxury Guest"
                    required
                  />
                </label>
              </div>

              <div className="tsm-field">
                <span>Rating *</span>
                <div className="tsm-ratingPicker">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`tsm-starPick ${form.rating >= star ? "is-selected" : ""}`}
                      onClick={() => setForm({ ...form, rating: star })}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star size={18} />
                    </button>
                  ))}
                  <span className="tsm-ratingText">{form.rating} / 5</span>
                </div>
              </div>

              <label className="tsm-field">
                <span>Client Feedback Message *</span>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write what the guest shared about their stay..."
                  required
                />
              </label>

              <div className="tsm-modalFoot">
                <button
                  type="button"
                  className="tsm-cancelBtn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="tsm-primaryBtn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Update Testimonial"
                    : "Save Testimonial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="tsm-overlay" onClick={() => setDeleting(null)}>
          <div className="tsm-modal tsm-modal--sm" onClick={(e) => e.stopPropagation()}>
            <div className="tsm-modalHead">
              <h3>Delete Testimonial</h3>
              <button type="button" onClick={() => setDeleting(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="tsm-deleteBody">
              <p>
                Are you sure you want to delete the testimonial from{" "}
                <strong>{deleting.name}</strong>? This action cannot be undone.
              </p>
              <div className="tsm-modalFoot">
                <button
                  type="button"
                  className="tsm-cancelBtn"
                  onClick={() => setDeleting(null)}
                >
                  Cancel
                </button>
                <button type="button" className="tsm-dangerBtn" onClick={confirmDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`tsm-toast is-${toast.type}`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default TestimonialManagement;
