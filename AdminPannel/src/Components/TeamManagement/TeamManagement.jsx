import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  UserX,
  Globe,
} from "lucide-react";
import { API_BASE, resolveMediaUrl, isValidImageFile } from "../../config/api";
import "./TeamManagement.css";

const EMPTY_FORM = {
  name: "",
  role: "",
  facebook: "",
  twitter: "",
  linkedin: "",
  instagram: "",
  isActive: true,
  imageFile: null,
  imagePreview: "",
};

const TeamManagement = () => {
  const [members, setMembers] = useState([]);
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

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/team`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.members)) {
        setMembers(data.members);
      } else {
        showToast("error", data.message || "Failed to load team members.");
      }
    } catch {
      showToast("error", "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const stats = useMemo(() => {
    const active = members.filter((m) => m.isActive !== false).length;
    return {
      total: members.length,
      active,
      inactive: members.length - active,
    };
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? m.isActive !== false : m.isActive === false);
      const matchesQuery =
        !q ||
        (m.name || "").toLowerCase().includes(q) ||
        (m.role || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [members, query, statusFilter]);

  const openAddModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditing(member);
    setForm({
      name: member.name || "",
      role: member.role || "",
      facebook: member.social?.facebook || "",
      twitter: member.social?.twitter || "",
      linkedin: member.social?.linkedin || "",
      instagram: member.social?.instagram || "",
      isActive: member.isActive !== false,
      imageFile: null,
      imagePreview: resolveMediaUrl(member.image),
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
    if (!form.name.trim() || !form.role.trim()) {
      showToast("error", "Name and designation are required.");
      return;
    }
    if (!editing && !form.imageFile) {
      showToast("error", "Please upload a team member photo.");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("role", form.role.trim());
      fd.append("isActive", String(form.isActive));
      fd.append("facebook", form.facebook.trim());
      fd.append("twitter", form.twitter.trim());
      fd.append("linkedin", form.linkedin.trim());
      fd.append("instagram", form.instagram.trim());
      if (form.imageFile) {
        fd.append("image", form.imageFile);
      }

      const url = editing
        ? `${API_BASE}/api/team/${editing._id}`
        : `${API_BASE}/api/team`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save team member.");
      }

      if (editing) {
        setMembers((prev) =>
          prev.map((m) => (m._id === data.member._id ? data.member : m))
        );
        showToast("success", "Team member updated successfully.");
      } else {
        setMembers((prev) => [...prev, data.member]);
        showToast("success", "Team member added successfully.");
      }

      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      showToast("error", err.message || "Could not save team member.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member) => {
    try {
      const nextActive = member.isActive === false;
      const res = await fetch(`${API_BASE}/api/team/${member._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");
      setMembers((prev) =>
        prev.map((m) => (m._id === data.member._id ? data.member : m))
      );
      showToast(
        "success",
        `${member.name} marked as ${nextActive ? "Active" : "Inactive"}.`
      );
    } catch (err) {
      showToast("error", err.message || "Status update failed.");
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`${API_BASE}/api/team/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete.");
      setMembers((prev) => prev.filter((m) => m._id !== deleting._id));
      showToast("success", `${deleting.name} removed from team.`);
      setDeleting(null);
    } catch (err) {
      showToast("error", err.message || "Delete failed.");
    }
  };

  return (
    <div className="tm-page">
      {/* Banner */}
      <div className="tm-banner">
        <div className="tm-banner-left">
          <div className="tm-banner-icon">
            <Users size={26} />
          </div>
          <div>
            <h2>Team Management</h2>
            <p>Manage Expert Team Persons displayed on the Guest House homepage</p>
          </div>
        </div>
        <button type="button" className="tm-addBtn" onClick={openAddModal}>
          <Plus size={18} /> Add Team Member
        </button>
      </div>

      {/* Stats */}
      <div className="tm-stats">
        <div className="tm-statCard">
          <span className="tm-statIcon is-blue">
            <Users size={20} />
          </span>
          <div>
            <strong>{stats.total}</strong>
            <span>Total Members</span>
          </div>
        </div>
        <div className="tm-statCard">
          <span className="tm-statIcon is-green">
            <UserCheck size={20} />
          </span>
          <div>
            <strong>{stats.active}</strong>
            <span>Active on Homepage</span>
          </div>
        </div>
        <div className="tm-statCard">
          <span className="tm-statIcon is-slate">
            <UserX size={20} />
          </span>
          <div>
            <strong>{stats.inactive}</strong>
            <span>Hidden / Inactive</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="tm-toolbar">
        <div className="tm-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by member name or designation..."
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="tm-filterPills">
          {[
            { key: "all", label: `All (${stats.total})` },
            { key: "active", label: `Active (${stats.active})` },
            { key: "inactive", label: `Inactive (${stats.inactive})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`tm-filterPill ${statusFilter === tab.key ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="tm-empty">
          <Users size={34} />
          <h3>Loading team members...</h3>
          <p>Fetching records from the database.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="tm-empty">
          <Users size={34} />
          <h3>No team members found</h3>
          <p>
            {members.length === 0
              ? "Add your first team member to display them on the homepage."
              : "Try adjusting your search or filter."}
          </p>
          {members.length === 0 && (
            <button type="button" className="tm-primaryBtn" onClick={openAddModal}>
              <Plus size={16} /> Add Team Member
            </button>
          )}
        </div>
      ) : (
        <div className="tm-tableWrap">
          <table className="tm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Designation</th>
                <th>Social Links</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, idx) => {
                const socialCount = ["facebook", "twitter", "linkedin", "instagram"].filter(
                  (k) => Boolean(m.social?.[k])
                ).length;
                const active = m.isActive !== false;
                return (
                  <tr key={m._id}>
                    <td>
                      <span className="tm-index">{idx + 1}</span>
                    </td>
                    <td>
                      <div className="tm-memberCell">
                        <img
                          src={resolveMediaUrl(m.image)}
                          alt={m.name}
                          className="tm-avatar"
                        />
                        <strong>{m.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="tm-roleBadge">{m.role}</span>
                    </td>
                    <td>
                      <div className="tm-socialSummary">
                        <Globe size={14} />
                        <span>
                          {socialCount > 0
                            ? `${socialCount} link${socialCount > 1 ? "s" : ""} added`
                            : "No links"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`tm-statusBtn ${active ? "is-active" : "is-inactive"}`}
                        onClick={() => handleToggleActive(m)}
                        title="Click to toggle visibility on homepage"
                      >
                        {active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td>
                      <div className="tm-actions">
                        <button
                          type="button"
                          className="tm-iconBtn is-edit"
                          onClick={() => openEditModal(m)}
                          title="Edit member"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="tm-iconBtn is-delete"
                          onClick={() => setDeleting(m)}
                          title="Delete member"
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
        <div className="tm-overlay" onClick={closeModal}>
          <div className="tm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tm-modalHead">
              <h3>{editing ? "Edit Team Member" : "Add Team Member"}</h3>
              <button type="button" onClick={closeModal} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form className="tm-form" onSubmit={handleSubmit}>
              <div className="tm-uploadRow">
                <div className="tm-previewBox">
                  {form.imagePreview ? (
                    <img src={form.imagePreview} alt="Preview" />
                  ) : (
                    <Users size={28} />
                  )}
                </div>
                <div className="tm-uploadInfo">
                  <label className="tm-uploadBtn">
                    <Upload size={15} />
                    <span>{form.imagePreview ? "Change Photo" : "Upload Photo *"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      hidden
                    />
                  </label>
                  <small>Recommended: Square portrait photo (JPG/PNG/WEBP, max 5MB)</small>
                </div>
              </div>

              <div className="tm-grid2">
                <label className="tm-field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Esther Howard"
                    required
                  />
                </label>

                <label className="tm-field">
                  <span>Designation / Role *</span>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. CEO & Founder"
                    required
                  />
                </label>
              </div>

              <div className="tm-grid2">
                <label className="tm-field">
                  <span>Facebook URL</span>
                  <input
                    type="url"
                    value={form.facebook}
                    onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                    placeholder="https://facebook.com/..."
                  />
                </label>

                <label className="tm-field">
                  <span>X (Twitter) URL</span>
                  <input
                    type="url"
                    value={form.twitter}
                    onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                    placeholder="https://x.com/..."
                  />
                </label>

                <label className="tm-field">
                  <span>LinkedIn URL</span>
                  <input
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                  />
                </label>

                <label className="tm-field">
                  <span>Instagram URL</span>
                  <input
                    type="url"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                  />
                </label>
              </div>

              <label className="tm-checkbox">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Show this team member on the Homepage</span>
              </label>

              <div className="tm-modalFoot">
                <button
                  type="button"
                  className="tm-cancelBtn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="tm-primaryBtn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Update Member"
                    : "Save Team Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="tm-overlay" onClick={() => setDeleting(null)}>
          <div className="tm-modal tm-modal--sm" onClick={(e) => e.stopPropagation()}>
            <div className="tm-modalHead">
              <h3>Delete Team Member</h3>
              <button type="button" onClick={() => setDeleting(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="tm-deleteBody">
              <p>
                Are you sure you want to remove <strong>{deleting.name}</strong> ({deleting.role})?
                This action cannot be undone.
              </p>
              <div className="tm-modalFoot">
                <button
                  type="button"
                  className="tm-cancelBtn"
                  onClick={() => setDeleting(null)}
                >
                  Cancel
                </button>
                <button type="button" className="tm-dangerBtn" onClick={confirmDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`tm-toast is-${toast.type}`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
