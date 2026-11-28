import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  Search,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./BlogCategories.css";

const BlogCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/categories`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load categories.");
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (err) {
      showToast("error", err.message || "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("error", "Category name is required.");
      return;
    }

    setSaving(true);
    try {
      const url = editingId
        ? `${API_BASE}/api/categories/${editingId}`
        : `${API_BASE}/api/categories`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save category.");

      if (editingId) {
        setCategories((prev) =>
          prev.map((c) => (c._id === editingId ? data.category : c))
        );
        showToast("success", "Category updated successfully.");
      } else {
        setCategories((prev) => [...prev, data.category]);
        showToast("success", "Category added successfully.");
      }

      resetForm();
    } catch (err) {
      showToast("error", err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || "");
    setDescription(cat.description || "");
  };

  const handleDelete = async (cat) => {
    try {
      const res = await fetch(`${API_BASE}/api/categories/${cat._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete category.");

      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      if (editingId === cat._id) resetForm();
      showToast("success", "Category deleted.");
    } catch (err) {
      showToast("error", err.message || "Could not delete category.");
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
    );
  }, [categories, query]);

  return (
    <div className="bc-page">
      <div className="bc-banner">
        <div className="bc-banner-icon">
          <Tags size={24} />
        </div>
        <div className="bc-banner-text">
          <h2>Blog Categories</h2>
          <p>
            Create and manage categories used when posting blogs at Srikhetra
            Guest House
          </p>
        </div>
      </div>

      <div className="bc-grid">
        {/* Form */}
        <section className="bc-card">
          <h3 className="bc-card-title">
            {editingId ? <Pencil size={18} /> : <Plus size={18} />}
            {editingId ? "Edit Category" : "Add New Category"}
          </h3>

          <form className="bc-form" onSubmit={handleSubmit}>
            <div className="bc-field">
              <label htmlFor="bc-name">Category Name *</label>
              <input
                id="bc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Travel Guide"
                maxLength={80}
              />
            </div>

            <div className="bc-field">
              <label htmlFor="bc-desc">Description</label>
              <textarea
                id="bc-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short note about this category (optional)"
                maxLength={240}
              />
            </div>

            <div className="bc-form-actions">
              {editingId && (
                <button
                  type="button"
                  className="bc-btn bc-btn--outline"
                  onClick={resetForm}
                  disabled={saving}
                >
                  <X size={16} /> Cancel
                </button>
              )}
              <button
                type="submit"
                className="bc-btn bc-btn--primary"
                disabled={saving}
              >
                <Save size={16} />
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Save Category"}
              </button>
            </div>
          </form>
        </section>

        {/* List */}
        <section className="bc-card">
          <div className="bc-list-header">
            <h3 className="bc-card-title" style={{ margin: 0 }}>
              All Categories ({categories.length})
            </h3>

            <div className="bc-search">
              <Search size={16} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories..."
              />
            </div>
          </div>

          {loading ? (
            <div className="bc-empty">Loading categories...</div>
          ) : filtered.length === 0 ? (
            <div className="bc-empty">
              {categories.length === 0
                ? "No categories added yet. Create your first category on the left."
                : "No categories match your search."}
            </div>
          ) : (
            <div className="bc-list">
              {filtered.map((cat) => (
                <div className="bc-item" key={cat._id}>
                  <div className="bc-item-info">
                    <h4>{cat.name}</h4>
                    {cat.description && <p>{cat.description}</p>}
                    <span className="bc-item-slug">/{cat.slug}</span>
                  </div>

                  <div className="bc-item-actions">
                    <button
                      type="button"
                      className="bc-icon-btn"
                      onClick={() => handleEdit(cat)}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="bc-icon-btn bc-icon-btn--danger"
                      onClick={() => handleDelete(cat)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {toast && (
        <div className={`bc-toast bc-toast--${toast.type}`} role="status">
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Close">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

export default BlogCategories;
