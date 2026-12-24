import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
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
import "tinymce/plugins/charmap";
import "tinymce/plugins/preview";
import "tinymce/plugins/searchreplace";
import "tinymce/plugins/visualblocks";
import "tinymce/plugins/code";
import "tinymce/plugins/fullscreen";
import "tinymce/plugins/table";
import "tinymce/plugins/help";
import "tinymce/plugins/wordcount";
import {
  BedDouble,
  MapPin,
  Clock,
  Users,
  IndianRupee,
  Percent,
  Star,
  ImagePlus,
  UploadCloud,
  RotateCcw,
  Save,
  FileText,
  ClipboardList,
  HelpCircle,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Wifi,
  Wind,
  Tv,
  ConciergeBell,
  Car,
  Coffee,
  Flame,
  Shirt,
  Bath,
  Laptop,
  CupSoda,
  Archive,
  ShieldCheck,
  Zap,
  Sun,
  ArrowUpDown,
  Sparkles,
  Droplets,
} from "lucide-react";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./AddRooms.css";

const AMENITIES = [
  { name: "Air Conditioning", icon: Wind },
  { name: "Free Wi-Fi", icon: Wifi },
  { name: "LED Smart TV", icon: Tv },
  { name: "Room Service", icon: ConciergeBell },
  { name: "Free Parking", icon: Car },
  { name: "Complimentary Breakfast", icon: Coffee },
  { name: "Hot Water / Geyser", icon: Flame },
  { name: "Laundry Service", icon: Shirt },
  { name: "Attached Bathroom", icon: Bath },
  { name: "Work Desk", icon: Laptop },
  { name: "Tea / Coffee Maker", icon: CupSoda },
  { name: "Wardrobe / Closet", icon: Archive },
  { name: "24x7 Security / CCTV", icon: ShieldCheck },
  { name: "Power Backup", icon: Zap },
  { name: "Balcony / Terrace", icon: Sun },
  { name: "Elevator / Lift", icon: ArrowUpDown },
  { name: "Daily Housekeeping", icon: Sparkles },
  { name: "Mineral Water", icon: Droplets },
];

const TINYMCE_INIT = {
  height: 240,
  menubar: false,
  skin: false,
  content_css: false,
  plugins: [
    "advlist",
    "autolink",
    "lists",
    "link",
    "charmap",
    "preview",
    "searchreplace",
    "visualblocks",
    "code",
    "fullscreen",
    "table",
    "help",
    "wordcount",
  ],
  toolbar:
    "undo redo | blocks | bold italic underline | alignleft aligncenter alignright | bullist numlist | link table | removeformat code",
  content_style:
    "body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; color: #1e293b; }",
};

const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();

const INITIAL_FORM = {
  title: "",
  description: "",
  specification: "",
  location: "Srikhetra Guest House, Puri, Odisha",
  checkIn: "12:00",
  checkOut: "11:00",
  maxPersons: "2",
  totalRooms: "1",
  price: "",
  discountPrice: "",
  amenities: [],
  faqs: [{ question: "", answer: "" }],
};

const AddRooms = ({ onSave }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("id");

  const [form, setForm] = useState(INITIAL_FORM);
  // Each item: { id, url, file?: File, existingPath?: string, name: string }
  const [galleryItems, setGalleryItems] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!editId) {
      setForm(INITIAL_FORM);
      setGalleryItems([]);
      setError("");
      setSuccess("");
      return;
    }

    let cancelled = false;
    const loadRoom = async () => {
      setLoadingRoom(true);
      try {
        const res = await fetch(`${API_BASE}/api/rooms/${editId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load room.");
        if (cancelled) return;

        const r = data.room;
        setForm({
          title: r.title || "",
          description: r.description || "",
          specification: r.specification || "",
          location: r.location || "",
          checkIn: r.checkIn || "12:00",
          checkOut: r.checkOut || "11:00",
          maxPersons: r.maxPersons ?? "2",
          totalRooms: r.totalRooms ?? "1",
          price: r.price ?? "",
          discountPrice: r.discountPrice ?? "",
          amenities: Array.isArray(r.amenities) ? r.amenities : [],
          faqs:
            Array.isArray(r.faqs) && r.faqs.length > 0
              ? r.faqs.map((f) => ({
                  question: f.question || "",
                  answer: f.answer || "",
                }))
              : [{ question: "", answer: "" }],
        });

        const existingPaths = Array.from(
          new Set(
            [
              ...(Array.isArray(r.images) ? r.images : []),
              ...(r.image ? [r.image] : []),
            ].filter(Boolean)
          )
        );

        setGalleryItems(
          existingPaths.map((p, idx) => ({
            id: `existing-${idx}-${p}`,
            url: resolveMediaUrl(p),
            existingPath: p,
            name: p.split("/").pop() || `Room photo ${idx + 1}`,
          }))
        );
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load room details.");
      } finally {
        if (!cancelled) setLoadingRoom(false);
      }
    };

    loadRoom();
    return () => {
      cancelled = true;
    };
  }, [editId]);

  const finalPrice = useMemo(() => {
    const price = Number(form.price) || 0;
    const discount = Number(form.discountPrice) || 0;
    return Math.max(0, price - discount);
  }, [form.price, form.discountPrice]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setSuccess("");
  };

  const toggleAmenity = (amenityName) => {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenityName)
        ? current.amenities.filter((item) => item !== amenityName)
        : [...current.amenities, amenityName],
    }));
  };

  const addFaqRow = () => {
    setForm((current) => ({
      ...current,
      faqs: [...current.faqs, { question: "", answer: "" }],
    }));
  };

  const updateFaqRow = (index, field, value) => {
    setForm((current) => ({
      ...current,
      faqs: current.faqs.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
    setError("");
  };

  const removeFaqRow = (index) => {
    setForm((current) => {
      const next = current.faqs.filter((_, idx) => idx !== index);
      return {
        ...current,
        faqs: next.length ? next : [{ question: "", answer: "" }],
      };
    });
  };

  const processImages = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const validNew = [];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setError("Only JPG, PNG, or WebP images are allowed.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 5MB limit.`);
        return;
      }
      validNew.push({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: URL.createObjectURL(file),
        file,
        name: file.name,
      });
    }

    setGalleryItems((prev) => [...prev, ...validNew].slice(0, 10));
    setError("");
    setSuccess("");
  };

  const handleFileChange = (event) => {
    processImages(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    processImages(event.dataTransfer.files);
  };

  const removeImageItem = (id) => {
    setGalleryItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.file && target?.url) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const clearAllImages = () => {
    galleryItems.forEach((item) => {
      if (item.file && item.url) URL.revokeObjectURL(item.url);
    });
    setGalleryItems([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReset = () => {
    clearAllImages();
    setForm(INITIAL_FORM);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !stripHtml(form.description) || !form.location.trim()) {
      setError("Please complete the room title, description, and location.");
      return;
    }
    if (!form.maxPersons || Number(form.maxPersons) < 1 || Number(form.maxPersons) > 20) {
      setError("Max persons allowed must be between 1 and 20.");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setError("Please enter a valid room price.");
      return;
    }
    if (Number(form.discountPrice || 0) > Number(form.price)) {
      setError("Discount amount cannot be greater than the room price.");
      return;
    }
    if (galleryItems.length === 0) {
      setError("Please upload at least one guest house room image.");
      return;
    }

    const validFaqs = form.faqs
      .map((f) => ({
        question: f.question.trim(),
        answer: f.answer.trim(),
      }))
      .filter((f) => f.question && f.answer);

    const incompleteFaq = form.faqs.some(
      (f) => (f.question.trim() && !f.answer.trim()) || (!f.question.trim() && f.answer.trim())
    );
    if (incompleteFaq) {
      setError("Each FAQ must have both a question and an answer.");
      return;
    }

    const fd = new FormData();
    fd.append("title", form.title.trim());
    fd.append("description", form.description.trim());
    fd.append("specification", form.specification.trim());
    fd.append("location", form.location.trim());
    fd.append("checkIn", form.checkIn || "12:00");
    fd.append("checkOut", form.checkOut || "11:00");
    fd.append("maxPersons", String(Number(form.maxPersons)));
    fd.append("totalRooms", String(Math.max(1, Number(form.totalRooms) || 1)));
    fd.append("price", String(Number(form.price)));
    fd.append("discountPrice", String(Number(form.discountPrice || 0)));
    fd.append("finalPrice", String(finalPrice));
    fd.append("amenities", JSON.stringify(form.amenities));
    fd.append("faqs", JSON.stringify(validFaqs));

    const keptExisting = galleryItems
      .filter((item) => item.existingPath)
      .map((item) => item.existingPath);
    if (editId) {
      fd.append("existingImages", JSON.stringify(keptExisting));
    }

    galleryItems
      .filter((item) => item.file)
      .forEach((item) => fd.append("images", item.file));

    setSaving(true);
    try {
      const url = editId
        ? `${API_BASE}/api/rooms/${editId}`
        : `${API_BASE}/api/rooms`;
      const res = await fetch(url, {
        method: editId ? "PUT" : "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to save room.");

      if (typeof onSave === "function") onSave(data.room);

      if (editId) {
        setSuccess("Room updated successfully!");
        setTimeout(() => navigate("/admin/rooms/manage"), 750);
      } else {
        setSuccess("Room saved to database successfully!");
        setForm(INITIAL_FORM);
        clearAllImages();
      }
    } catch (err) {
      setError(err.message || "Unable to save room details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="add-room-page">
      <section className="add-room-card">
        <header className="add-room-card-header">
          <div className="add-room-header-icon"><BedDouble size={30} /></div>
          <div>
            <h2>{editId ? "Edit Room" : "Add New Room"}</h2>
            <p>
              {loadingRoom
                ? "Loading room details..."
                : "Fill in the details to add or update a room at Srikhetra Guest House"}
            </p>
          </div>
          <span className="add-room-header-tag">{editId ? "EDIT ROOM" : "ROOM SETUP"}</span>
        </header>

        <form className="add-room-form" onSubmit={handleSubmit}>
          {error && <div className="add-room-alert add-room-alert-error" role="alert">{error}</div>}
          {success && <div className="add-room-alert add-room-alert-success"><CheckCircle2 size={18} />{success}</div>}

          <div className="add-room-grid add-room-grid-two">
            <div className="add-room-field">
              <label htmlFor="room-title"><BedDouble /> Room Title <b>*</b></label>
              <div className="add-room-input-wrap">
                <BedDouble className="add-room-input-icon" size={19} />
                <input id="room-title" name="title" value={form.title} onChange={updateField} placeholder="e.g. Deluxe AC Double Room" required />
              </div>
            </div>

            <div className="add-room-field">
              <label htmlFor="room-location"><MapPin /> Location (Address) <b>*</b></label>
              <div className="add-room-input-wrap">
                <MapPin className="add-room-input-icon" size={19} />
                <input id="room-location" name="location" value={form.location} onChange={updateField} placeholder="Enter room or property location" required />
              </div>
            </div>
          </div>

          <div className="add-room-grid add-room-grid-two add-room-date-row">
            <div className="add-room-field">
              <label htmlFor="room-checkin"><Clock /> Check In Time</label>
              <div className="add-room-input-wrap">
                <Clock className="add-room-input-icon" size={19} />
                <input id="room-checkin" type="time" name="checkIn" value={form.checkIn} onChange={updateField} />
              </div>
            </div>
            <div className="add-room-field">
              <label htmlFor="room-checkout"><Clock /> Check Out Time</label>
              <div className="add-room-input-wrap">
                <Clock className="add-room-input-icon" size={19} />
                <input id="room-checkout" type="time" name="checkOut" value={form.checkOut} onChange={updateField} />
              </div>
            </div>
          </div>

          <div className="add-room-grid add-room-grid-two add-room-time-row">
            <div className="add-room-field">
              <label htmlFor="room-max-persons"><Users /> Max Persons Allowed <b>*</b></label>
              <div className="add-room-input-wrap">
                <Users className="add-room-input-icon" size={19} />
                <input
                  id="room-max-persons"
                  type="number"
                  name="maxPersons"
                  min="1"
                  max="20"
                  step="1"
                  value={form.maxPersons}
                  onChange={updateField}
                  placeholder="e.g. 2"
                  required
                />
              </div>
            </div>
            <div className="add-room-field">
              <label htmlFor="room-total-rooms"><BedDouble /> Room Count (Available Rooms) <b>*</b></label>
              <div className="add-room-input-wrap">
                <BedDouble className="add-room-input-icon" size={19} />
                <input
                  id="room-total-rooms"
                  type="number"
                  name="totalRooms"
                  min="1"
                  max="500"
                  step="1"
                  value={form.totalRooms}
                  onChange={updateField}
                  placeholder="e.g. 5"
                  required
                />
              </div>
            </div>
          </div>

          <div className="add-room-grid add-room-grid-three add-room-price-row">
            <div className="add-room-field">
              <label htmlFor="room-price"><IndianRupee /> Price (₹) <b>*</b></label>
              <div className="add-room-input-wrap">
                <IndianRupee className="add-room-input-icon" size={19} />
                <input id="room-price" type="number" name="price" min="1" step="1" value={form.price} onChange={updateField} placeholder="Enter room price" required />
              </div>
            </div>
            <div className="add-room-field">
              <label htmlFor="room-discount"><Percent /> Discount Amount (₹)</label>
              <div className="add-room-input-wrap">
                <Percent className="add-room-input-icon" size={19} />
                <input id="room-discount" type="number" name="discountPrice" min="0" step="1" value={form.discountPrice} onChange={updateField} placeholder="Enter discount amount" />
              </div>
            </div>
            <div className="add-room-field">
              <label htmlFor="room-final-price"><Star /> Final Price (₹)</label>
              <div className="add-room-input-wrap add-room-final-price">
                <IndianRupee className="add-room-input-icon" size={19} />
                <input id="room-final-price" value={finalPrice.toLocaleString("en-IN")} readOnly aria-readonly="true" />
              </div>
            </div>
          </div>

          <div className="add-room-grid add-room-grid-two add-room-editors-row">
            <div className="add-room-field">
              <label><FileText /> Description <b>*</b></label>
              <div className="add-room-editor-wrap">
                <Editor
                  licenseKey="gpl"
                  value={form.description}
                  onEditorChange={(content) => {
                    setForm((prev) => ({ ...prev, description: content }));
                    if (error) setError("");
                  }}
                  init={TINYMCE_INIT}
                />
              </div>
            </div>

            <div className="add-room-field">
              <label><ClipboardList /> Specification</label>
              <div className="add-room-editor-wrap">
                <Editor
                  licenseKey="gpl"
                  value={form.specification}
                  onEditorChange={(content) => {
                    setForm((prev) => ({ ...prev, specification: content }));
                    if (error) setError("");
                  }}
                  init={TINYMCE_INIT}
                />
              </div>
            </div>
          </div>

          <div className="add-room-grid add-room-media-grid">
            <div className="add-room-field">
              <label><ImagePlus /> Upload Guest House Images <b>*</b> (Up to 10)</label>
              <input
                ref={fileInputRef}
                className="add-room-file-input"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />

              <button
                type="button"
                className={`add-room-upload-zone ${dragActive ? "is-dragging" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <UploadCloud size={34} />
                <strong>
                  {galleryItems.length > 0
                    ? `Click to add more photos (${galleryItems.length}/10 selected)`
                    : "Click to upload multiple images"}
                </strong>
                <span>or drag and drop your room photos here</span>
                <small>JPG, PNG or WebP · Max 5MB each · First image is cover photo</small>
              </button>

              {galleryItems.length > 0 && (
                <div className="add-room-multi-preview-grid">
                  {galleryItems.map((item, idx) => (
                    <div className="add-room-multi-card" key={item.id}>
                      <img src={item.url} alt={item.name} />
                      {idx === 0 && <span className="add-room-cover-badge">Cover</span>}
                      <button
                        type="button"
                        className="add-room-multi-remove"
                        onClick={() => removeImageItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="add-room-field">
              <label><Star /> Room &amp; Hotel Amenities ({form.amenities.length} selected)</label>
              <div className="add-room-amenities">
                {AMENITIES.map((amenity) => {
                  const Icon = amenity.icon;
                  const checked = form.amenities.includes(amenity.name);
                  return (
                    <label
                      className={`add-room-amenity ${checked ? "is-checked" : ""}`}
                      key={amenity.name}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAmenity(amenity.name)}
                      />
                      <span className="add-room-amenity-icon">
                        <Icon size={15} />
                      </span>
                      <span className="add-room-amenity-label">{amenity.name}</span>
                    </label>
                  );
                })}
              </div>
              <p className="add-room-hint">Select all room and guest house facilities available for this room.</p>
            </div>
          </div>

          {/* ROOM FAQs */}
          <div className="add-room-faq-section">
            <div className="add-room-faq-header">
              <div>
                <label><HelpCircle size={16} /> Room FAQs</label>
                <p className="add-room-hint">Add common guest questions &amp; answers for this room.</p>
              </div>
              <button type="button" className="add-room-faq-add-btn" onClick={addFaqRow}>
                <Plus size={16} /> Add FAQ
              </button>
            </div>

            <div className="add-room-faq-list">
              {form.faqs.map((faq, idx) => (
                <div className="add-room-faq-card" key={idx}>
                  <div className="add-room-faq-card-top">
                    <span>FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      className="add-room-faq-remove"
                      onClick={() => removeFaqRow(idx)}
                      aria-label={`Remove FAQ ${idx + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="add-room-grid add-room-grid-two">
                    <div className="add-room-input-wrap">
                      <HelpCircle className="add-room-input-icon" size={17} />
                      <input
                        type="text"
                        placeholder="Question (e.g. Is early check-in available?)"
                        value={faq.question}
                        onChange={(e) => updateFaqRow(idx, "question", e.target.value)}
                      />
                    </div>
                    <div className="add-room-input-wrap">
                      <FileText className="add-room-input-icon" size={17} />
                      <input
                        type="text"
                        placeholder="Answer (e.g. Yes, subject to room availability.)"
                        value={faq.answer}
                        onChange={(e) => updateFaqRow(idx, "answer", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="add-room-form-footer">
            <p><span>*</span> Required fields</p>
            <div className="add-room-actions">
              <button type="button" className="add-room-reset-btn" onClick={handleReset} disabled={saving}><RotateCcw size={18} /> Reset</button>
              <button type="submit" className="add-room-save-btn" disabled={saving || loadingRoom}>
                <Save size={18} />
                {saving ? "Saving..." : editId ? "Update Room" : "Save Room"}
              </button>
            </div>
          </div>
        </form>
      </section>
      <p className="add-room-page-footnote">© {new Date().getFullYear()} Srikhetra Guest House · Manage your rooms with ease.</p>
    </main>
  );
};

export default AddRooms;
