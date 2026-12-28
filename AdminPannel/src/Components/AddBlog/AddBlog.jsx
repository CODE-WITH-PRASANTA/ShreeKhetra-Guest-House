
import React, { useState, useRef, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  PenSquare, FileText, Type, Link2, FolderOpen, Tags,
  CalendarDays, ImagePlus, UploadCloud, X,
  Eye, EyeOff, Save, Send, RotateCcw,
  CheckCircle2, AlertCircle
} from "lucide-react";
import { Editor } from "@tinymce/tinymce-react";
import "tinymce/tinymce";
import "tinymce/models/dom/model";
import "tinymce/themes/silver";
import "tinymce/icons/default";
import "tinymce/skins/ui/oxide/skin.css";
import "tinymce/plugins/advlist";
import "tinymce/plugins/autolink";
import "tinymce/plugins/lists";
import "tinymce/plugins/link";
import "tinymce/plugins/image";
import "tinymce/plugins/charmap";
import "tinymce/plugins/preview";
import "tinymce/plugins/anchor";
import "tinymce/plugins/searchreplace";
import "tinymce/plugins/visualblocks";
import "tinymce/plugins/code";
import "tinymce/plugins/fullscreen";
import "tinymce/plugins/insertdatetime";
import "tinymce/plugins/media";
import "tinymce/plugins/table";
import "tinymce/plugins/help";
import "tinymce/plugins/wordcount";

import { API_BASE, resolveMediaUrl, isValidImageFile } from "../../config/api";
import "./AddBlog.css";

const INITIAL = {
  title: "",
  slug: "",
  category: "",
  subCategory: "",
  publishDate: "",
  excerpt: "",
  content: "",
};

const slugify = (text) =>
  text.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const Field = ({ icon: Icon, label, required, error, children, className = "" }) => (
  <div className={`ab-field ${className}`}>
    <label className="ab-label">
      <Icon size={16} className="ab-label-icon" />
      <span>{label}</span>
      {required && <b className="ab-required">*</b>}
    </label>
    {children}
    {error && (
      <p className="ab-error">
        <AlertCircle size={14} /> {error}
      </p>
    )}
  </div>
);

const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`ab-toast ab-toast--${toast.type}`} role="status">
      {toast.type === "success"
        ? <CheckCircle2 size={18} />
        : <AlertCircle size={18} />}
      <span>{toast.message}</span>
      <button type="button" className="ab-toast-close" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
};

const AddBlog = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("id");

  const [form, setForm] = useState(INITIAL);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [image, setImage] = useState(null);
  const [removedExistingImage, setRemovedExistingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingBlog, setLoadingBlog] = useState(false);
  const [toast, setToast] = useState(null);

  const fileRef = useRef(null);

  const plainContent = useMemo(
    () => form.content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim(),
    [form.content]
  );

  const wordCount = useMemo(
    () => (plainContent ? plainContent.split(/\s+/).length : 0),
    [plainContent]
  );

  // Fetch dynamic categories & sub categories from database
  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          fetch(`${API_BASE}/api/categories?active=true`),
          fetch(`${API_BASE}/api/subcategories?active=true`),
        ]);
        const catData = await catRes.json();
        const subData = await subRes.json();
        if (!cancelled && catRes.ok && Array.isArray(catData.categories)) {
          setCategories(catData.categories);
        }
        if (!cancelled && subRes.ok && Array.isArray(subData.subCategories)) {
          setSubCategories(subData.subCategories);
        }
      } catch {
        if (!cancelled) {
          setCategories([]);
          setSubCategories([]);
        }
      }
    };
    loadCategories();
    return () => { cancelled = true; };
  }, []);

  const filteredSubCategories = useMemo(() => {
    if (!form.category) return [];
    return subCategories.filter(
      (s) =>
        (s.category?.name || "").toLowerCase() ===
        form.category.trim().toLowerCase()
    );
  }, [subCategories, form.category]);

  // Load existing blog when editing (?id=...)
  useEffect(() => {
    if (!editId) {
      setForm(INITIAL);
      setTags([]);
      setSlugTouched(false);
      setImage(null);
      setRemovedExistingImage(false);
      setErrors({});
      return;
    }

    let cancelled = false;
    const loadBlog = async () => {
      setLoadingBlog(true);
      try {
        const res = await fetch(`${API_BASE}/api/blogs/${editId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load blog");
        if (cancelled) return;

        const b = data.blog;
        setForm({
          title: b.title || "",
          slug: b.slug || "",
          category: b.category || "",
          subCategory: b.subCategory || "",
          publishDate: b.publishDate || "",
          excerpt: b.excerpt || "",
          content: b.content || "",
        });
        setSlugTouched(true);
        setTags(Array.isArray(b.tags) ? b.tags : []);
        setRemovedExistingImage(false);
        setImage(
          b.coverImage
            ? { file: null, url: resolveMediaUrl(b.coverImage), existing: true }
            : null
        );
      } catch (err) {
        if (!cancelled) {
          setToast({ type: "error", message: err.message || "Could not load blog." });
        }
      } finally {
        if (!cancelled) setLoadingBlog(false);
      }
    };

    loadBlog();
    return () => { cancelled = true; };
  }, [editId]);

  // Entrance animation restarts whenever this page mounts.
  useEffect(() => {
    const page = document.querySelector(".ab-page");
    if (!page) return;

    page.classList.remove("ab-page--entered");
    void page.offsetWidth;
    page.classList.add("ab-page--entered");
  }, []);

  useEffect(() => {
    return () => {
      if (image?.url && !image.existing) URL.revokeObjectURL(image.url);
    };
  }, [image]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "title" && !slugTouched) {
        next.slug = slugify(value);
      }
      return next;
    });

    if (errors[name]) {
      setErrors((p) => ({ ...p, [name]: "" }));
    }
  };

  const handleSlug = (e) => {
    setSlugTouched(true);
    setForm((p) => ({ ...p, slug: slugify(e.target.value) }));
  };

  const pickImage = (file) => {
    if (!file) return;

    if (!isValidImageFile(file)) {
      setToast({ type: "error", message: "Please choose a valid image." });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: "error", message: "Image must be smaller than 5 MB." });
      return;
    }

    setImage({ file, url: URL.createObjectURL(file), existing: false });
    setRemovedExistingImage(false);
    setErrors((p) => ({ ...p, image: "" }));
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    pickImage(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    if (image?.existing) setRemovedExistingImage(true);
    setImage(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/,$/, "");
    if (!t) return;

    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
      setTagInput("");
      return;
    }

    if (tags.length >= 8) {
      setToast({ type: "error", message: "You can add up to 8 tags." });
      return;
    }

    setTags((prev) => [...prev, t]);
    setTagInput("");
  };

  const onTagKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && !tagInput && tags.length) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const removeTag = (t) => {
    setTags((prev) => prev.filter((x) => x !== t));
  };

  const validate = (status) => {
    const err = {};

    if (!form.title.trim()) err.title = "Blog title is required.";

    if (status === "published") {
      if (!form.category) err.category = "Please select a category.";
      if (!form.excerpt.trim()) err.excerpt = "Add a short summary.";
      if (plainContent.length < 50) {
        err.content = "Write at least 50 characters of content.";
      }
      if (!image) err.image = "Please upload a cover image.";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const submit = async (status) => {
    if (!validate(status)) {
      setToast({
        type: "error",
        message: "Please fix the highlighted fields.",
      });
      return;
    }

    setSaving(true);

    const data = new FormData();

    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append("tags", JSON.stringify(tags));
    data.append("status", status);

    if (image?.file) {
      data.append("image", image.file);
    } else if (editId && removedExistingImage) {
      data.append("removeImage", "true");
    }

    try {
      const url = editId
        ? `${API_BASE}/api/blogs/${editId}`
        : `${API_BASE}/api/blogs`;
      const res = await fetch(url, {
        method: editId ? "PUT" : "POST",
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save blog.");

      setToast({
        type: "success",
        message: editId
          ? "Blog updated successfully!"
          : status === "published"
            ? "Blog published successfully!"
            : "Draft saved.",
      });

      if (editId) {
        setTimeout(() => navigate("/admin/blog/management"), 750);
      } else if (status === "published") {
        resetForm(false);
      }
    } catch (err) {
      setToast({
        type: "error",
        message: err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = (notify = true) => {
    setForm(INITIAL);
    setTags([]);
    setTagInput("");
    setSlugTouched(false);
    setErrors({});
    setShowPreview(false);
    removeImage();

    if (notify) {
      setToast({ type: "success", message: "Form cleared." });
    }
  };

  return (
    <div className="ab-page">

      <div className="ab-background-glow ab-glow-one"></div>
      <div className="ab-background-glow ab-glow-two"></div>

      <section className="ab-card">
        <form
          className="ab-form"
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          <div className="ab-grid">

            <Field icon={Type} label="Blog Title" required error={errors.title}>
              <div className={`ab-input ${errors.title ? "is-invalid" : ""}`}>
                <Type size={18} />
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Best time to visit Puri Jagannath Temple"
                  maxLength={120}
                />
              </div>
            </Field>

            <Field icon={Link2} label="URL Slug">
              <div className="ab-input">
                <Link2 size={18} />
                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleSlug}
                  placeholder="auto-generated-from-title"
                />
              </div>
            </Field>

            <Field icon={FolderOpen} label="Category" required error={errors.category}>
              <div className={`ab-input ${errors.category ? "is-invalid" : ""}`}>
                <FolderOpen size={18} />
                <select
                  name="category"
                  value={form.category}
                  onChange={(e) => {
                    const nextCategory = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      category: nextCategory,
                      subCategory: "",
                    }));
                    if (errors.category) {
                      setErrors((prev) => ({ ...prev, category: "" }));
                    }
                  }}
                >
                  <option value="">
                    {categories.length
                      ? "Select a category"
                      : "No categories found — add one first"}
                  </option>
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </Field>

            <Field icon={FolderOpen} label="Sub Category">
              <div className="ab-input">
                <FolderOpen size={18} />
                <select
                  name="subCategory"
                  value={form.subCategory}
                  onChange={handleChange}
                  disabled={!form.category}
                >
                  <option value="">
                    {!form.category
                      ? "Select a category first"
                      : filteredSubCategories.length
                        ? "Select a sub category (optional)"
                        : "No sub categories for this category"}
                  </option>
                  {filteredSubCategories.map((sc) => (
                    <option key={sc._id} value={sc.name}>{sc.name}</option>
                  ))}
                </select>
              </div>
            </Field>

            <Field icon={CalendarDays} label="Publish Date">
              <div className="ab-input">
                <CalendarDays size={18} />
                <input
                  type="date"
                  name="publishDate"
                  value={form.publishDate}
                  onChange={handleChange}
                />
              </div>
            </Field>

            <Field
              icon={FileText}
              label="Short Summary"
              required
              error={errors.excerpt}
              className="ab-span-2"
            >
              <div className={`ab-input ab-input--area ${errors.excerpt ? "is-invalid" : ""}`}>
                <FileText size={18} />
                <textarea
                  name="excerpt"
                  rows={2}
                  value={form.excerpt}
                  onChange={handleChange}
                  maxLength={220}
                  placeholder="A short teaser shown on the blog listing page..."
                />
              </div>
              <span className="ab-counter">{form.excerpt.length}/220</span>
            </Field>

            <Field icon={Tags} label="Tags" className="ab-span-2">
              <div
                className="ab-tags-box"
                onClick={() => document.getElementById("ab-tag-input")?.focus()}
              >
                {tags.map((t) => (
                  <span className="ab-tag" key={t}>
                    #{t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      aria-label={`Remove ${t}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}

                <input
                  id="ab-tag-input"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={onTagKey}
                  onBlur={addTag}
                  placeholder={tags.length ? "Add more..." : "Type a tag and press Enter"}
                />
              </div>
            </Field>

            <Field
              icon={ImagePlus}
              label="Cover Image"
              required
              error={errors.image}
              className="ab-span-2"
            >
              {!image ? (
                <div
                  className={`ab-drop ${dragOver ? "is-over" : ""} ${errors.image ? "is-invalid" : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileRef.current?.click();
                    }
                  }}
                >
                  <div className="ab-drop-icon">
                    <UploadCloud size={24} />
                  </div>
                  <p className="ab-drop-title">Click to upload or drag & drop</p>
                  <p className="ab-drop-sub">JPG, PNG or WEBP · up to 5 MB</p>
                </div>
              ) : (
                <div className="ab-preview-img">
                  <img src={image.url} alt="Cover preview" />
                  <div className="ab-preview-actions">
                    <button
                      type="button"
                      className="ab-btn ab-btn--light"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus size={16} /> Change
                    </button>
                    <button
                      type="button"
                      className="ab-btn ab-btn--danger-light"
                      onClick={removeImage}
                    >
                      <X size={16} /> Remove
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => pickImage(e.target.files?.[0])}
              />
            </Field>

            <Field
              icon={PenSquare}
              label="Blog Content"
              required
              error={errors.content}
              className="ab-span-2"
            >
              <div className={`ab-editor ${errors.content ? "is-invalid" : ""}`}>
                <div className="ab-toolbar">
                  <span className="ab-words">{wordCount} words</span>
                  <span className="ab-toolbar-spacer" />

                  <button
                    type="button"
                    className={`ab-toggle ${showPreview ? "is-on" : ""}`}
                    onClick={() => setShowPreview((v) => !v)}
                  >
                    {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                    {showPreview ? "Edit" : "Preview"}
                  </button>
                </div>

                {showPreview ? (
                  <div className="ab-live">
                    {image && <img src={image.url} alt="" className="ab-live-cover" />}
                    <h3>{form.title || "Untitled blog"}</h3>
                    {form.category && <span className="ab-live-cat">{form.category}</span>}
                    <div
                      className="ab-live-body"
                      dangerouslySetInnerHTML={{
                        __html: form.content || "<p>Nothing to preview yet.</p>",
                      }}
                    />
                  </div>
                ) : (
                  <div className="ab-tinymce-wrap">
                    <Editor
                      licenseKey="gpl"
                      value={form.content}
                      onEditorChange={(content) => {
                        setForm((p) => ({ ...p, content }));
                        if (errors.content) {
                          setErrors((p) => ({ ...p, content: "" }));
                        }
                      }}
                      init={{
                        height: 380,
                        menubar: true,
                        skin: false,
                        content_css: false,
                        plugins: [
                          "advlist",
                          "autolink",
                          "lists",
                          "link",
                          "image",
                          "charmap",
                          "preview",
                          "anchor",
                          "searchreplace",
                          "visualblocks",
                          "code",
                          "fullscreen",
                          "insertdatetime",
                          "media",
                          "table",
                          "help",
                          "wordcount",
                        ],
                        toolbar:
                          "undo redo | blocks | bold italic underline strikethrough | " +
                          "alignleft aligncenter alignright alignjustify | " +
                          "bullist numlist outdent indent | link image media table | " +
                          "blockquote code fullscreen | removeformat help",
                        placeholder: "Start writing your blog story here...",
                        content_style:
                          "body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.7; color: #1e293b; padding: 12px 16px; }",
                      }}
                    />
                  </div>
                )}
              </div>
            </Field>

          </div>

          <div className="ab-actions">
            <button
              type="button"
              className="ab-btn ab-btn--ghost"
              onClick={() => resetForm()}
              disabled={saving}
            >
              <RotateCcw size={16} /> Reset
            </button>

            <div className="ab-actions-right">
              <button
                type="button"
                className="ab-btn ab-btn--outline"
                onClick={() => submit("draft")}
                disabled={saving}
              >
                <Save size={16} /> Save Draft
              </button>

              <button
                type="button"
                className="ab-btn ab-btn--primary"
                onClick={() => submit("published")}
                disabled={saving || loadingBlog}
              >
                {saving ? <span className="ab-spinner" /> : <Send size={16} />}
                {saving ? "Saving..." : editId ? "Update Blog" : "Publish Blog"}
              </button>
            </div>
          </div>
        </form>
      </section>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default AddBlog;
