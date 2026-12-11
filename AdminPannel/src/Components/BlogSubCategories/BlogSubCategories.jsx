import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  Search,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  Layers,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./BlogSubCategories.css";

const BlogSubCategories = () => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [errors, setErrors] = useState({});
  const [filterCategory, setFilterCategory] = useState("all");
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, subRes] = await Promise.all([
        fetch(`${API_BASE}/api/categories`),
        fetch(`${API_BASE}/api/subcategories`),
      ]);
      const catData = await catRes.json();
      const subData = await subRes.json();

      if (!catRes.ok) {
        throw new Error(catData.message || "Failed to load categories.");
      }
      if (!subRes.ok) {
        throw new Error(subData.message || "Failed to load sub categories.");
      }

      setCategories(Array.isArray(catData.categories) ? catData.categories : []);
      setSubCategories(
        Array.isArray(subData.subCategories) ? subData.subCategories : []
      );
    } catch (err) {
      showToast("error", err.message || "Could not load sub categories.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setCategoryId("");
    setName("");
    setDescription("");
    setIsActive(true);
    setEditingId(null);
    setErrors({});
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();

    if (!categoryId) {
      nextErrors.category = "Please select a parent category.";
    }

    if (!trimmedName) {
      nextErrors.name = "Sub category name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (trimmedName.length > 80) {
      nextErrors.name = "Name cannot exceed 80 characters.";
    } else if (categoryId) {
      const duplicate = subCategories.find((item) => {
        const parentId = item.category?._id || item.category;
        return (
          item._id !== editingId &&
          String(parentId) === String(categoryId) &&
          item.name?.trim().toLowerCase() === trimmedName.toLowerCase()
        );
      });
      if (duplicate) {
        nextErrors.name = "This sub category already exists under the selected category.";
      }
    }

    if (trimmedDesc.length > 240) {
      nextErrors.description = "Description cannot exceed 240 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const url = editingId
        ? `${API_BASE}/api/subcategories/${editingId}`
        : `${API_BASE}/api/subcategories`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: categoryId,
          name: name.trim(),
          description: description.trim(),
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save sub category.");
      }

      if (editingId) {
        setSubCategories((prev) =>
          prev.map((item) => (item._id === editingId ? data.subCategory : item))
        );
        showToast("success", "Sub category updated successfully.");
      } else {
        setSubCategories((prev) => [...prev, data.subCategory]);
        showToast("success", "Sub category added successfully.");
      }

      resetForm();
    } catch (err) {
      showToast("error", err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setCategoryId(item.category?._id || item.category || "");
    setName(item.name || "");
    setDescription(item.description || "");
    setIsActive(item.isActive !== false);
    setErrors({});
  };

  const handleToggleActive = async (item) => {
    try {
      const res = await fetch(`${API_BASE}/api/subcategories/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");

      setSubCategories((prev) =>
        prev.map((s) => (s._id === item._id ? data.subCategory : s))
      );
      showToast(
        "success",
        `Sub category marked ${data.subCategory.isActive ? "Active" : "Inactive"}.`
      );
    } catch (err) {
      showToast("error", err.message || "Could not update status.");
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete sub category "${item.name}"?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/subcategories/${item._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete sub category.");
      }

      setSubCategories((prev) => prev.filter((s) => s._id !== item._id));
      if (editingId === item._id) resetForm();
      showToast("success", "Sub category deleted.");
    } catch (err) {
      showToast("error", err.message || "Could not delete sub category.");
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subCategories.filter((item) => {
      const parentId = item.category?._id || item.category || "";
      const parentName = item.category?.name || "";
      const matchesCat =
        filterCategory === "all" || String(parentId) === String(filterCategory);
      const matchesQuery =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        parentName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [subCategories, filterCategory, query]);

  return (
    <div className="bsc-page">
      {toast && (
        <div className={`bsc-toast ${toast.type}`} role="status">
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="bsc-banner">
        <div className="bsc-banner-left">
          <div className="bsc-banner-icon">
            <FolderTree size={26} />
          </div>
          <div className="bsc-banner-text">
            <h2>Blog Sub Categories</h2>
            <p>
              Organize sub categories under parent blog categories with validation.
            </p>
          </div>
        </div>
        <div className="bsc-banner-stats">
          <div className="bsc-stat-pill">
            <span>{categories.length}</span> Categories
          </div>
          <div className="bsc-stat-pill">
            <span>{subCategories.length}</span> Sub Categories
          </div>
        </div>
      </div>

      <div className="bsc-grid">
        {/* Form Card */}
        <form className="bsc-card bsc-form" onSubmit={handleSubmit} noValidate>
          <div className="bsc-card-head">
            <h3>{editingId ? "Edit Sub Category" : "Add New Sub Category"}</h3>
            {editingId && (
              <button
                type="button"
                className="bsc-icon-btn"
                onClick={resetForm}
                title="Cancel edit"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <label className="bsc-field">
            <span>
              Parent Category <em>*</em>
            </span>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                if (errors.category) setErrors((p) => ({ ...p, category: "" }));
              }}
              className={errors.category ? "is-invalid" : ""}
            >
              <option value="">
                {categories.length
                  ? "Select parent category"
                  : "No categories found — create one first"}
              </option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <small className="bsc-error">{errors.category}</small>
            )}
          </label>

          <label className="bsc-field">
            <div className="bsc-label-row">
              <span>
                Sub Category Name <em>*</em>
              </span>
              <small className="bsc-counter">{name.trim().length}/80</small>
            </div>
            <input
              type="text"
              placeholder="e.g., Temple Architecture, Local Cuisine"
              value={name}
              maxLength={80}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: "" }));
              }}
              className={errors.name ? "is-invalid" : ""}
            />
            {errors.name && <small className="bsc-error">{errors.name}</small>}
          </label>

          <label className="bsc-field">
            <div className="bsc-label-row">
              <span>Description</span>
              <small className="bsc-counter">
                {description.trim().length}/240
              </small>
            </div>
            <textarea
              rows={3}
              placeholder="Short summary for this sub category..."
              value={description}
              maxLength={240}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((p) => ({ ...p, description: "" }));
                }
              }}
              className={errors.description ? "is-invalid" : ""}
            />
            {errors.description && (
              <small className="bsc-error">{errors.description}</small>
            )}
          </label>

          <label className="bsc-toggle-row">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Active (visible when posting blogs)</span>
          </label>

          <div className="bsc-form-actions">
            <button type="submit" className="bsc-btn-primary" disabled={saving}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Sub Category"
                  : "Add Sub Category"}
            </button>
            {editingId && (
              <button
                type="button"
                className="bsc-btn-ghost"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* List Card */}
        <div className="bsc-card bsc-list-card">
          <div className="bsc-list-head">
            <div className="bsc-list-title">
              <h3>All Sub Categories</h3>
              <span className="bsc-count-badge">{filtered.length}</span>
            </div>

            <div className="bsc-filters">
              <select
                className="bsc-filter-select"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter by parent category"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="bsc-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search sub categories..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bsc-empty">Loading sub categories...</div>
          ) : filtered.length === 0 ? (
            <div className="bsc-empty">
              <Layers size={30} />
              <p>
                No sub categories found. Add your first sub category on the left.
              </p>
            </div>
          ) : (
            <div className="bsc-list">
              {filtered.map((item) => (
                <div
                  key={item._id}
                  className={`bsc-item ${
                    editingId === item._id ? "is-editing" : ""
                  }`}
                >
                  <div className="bsc-item-main">
                    <div className="bsc-item-top">
                      <span className="bsc-parent-badge">
                        {item.category?.name || "Uncategorized"}
                      </span>
                      <button
                        type="button"
                        className={`bsc-status-pill ${
                          item.isActive !== false ? "active" : "inactive"
                        }`}
                        onClick={() => handleToggleActive(item)}
                        title="Toggle Active/Inactive"
                      >
                        {item.isActive !== false ? "Active" : "Inactive"}
                      </button>
                    </div>
                    <div className="bsc-item-title">
                      <strong>{item.name}</strong>
                      <span className="bsc-slug">/{item.slug}</span>
                    </div>
                    {item.description && (
                      <p className="bsc-desc">{item.description}</p>
                    )}
                  </div>

                  <div className="bsc-item-actions">
                    <button
                      type="button"
                      className="bsc-icon-btn edit"
                      onClick={() => handleEdit(item)}
                      title="Edit sub category"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="bsc-icon-btn danger"
                      onClick={() => handleDelete(item)}
                      title="Delete sub category"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogSubCategories;
