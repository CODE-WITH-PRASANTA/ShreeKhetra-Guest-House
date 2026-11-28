import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  BedDouble,
  MapPin,
  CalendarDays,
  IndianRupee,
  Percent,
  Star,
  ImagePlus,
  UploadCloud,
  RotateCcw,
  Save,
  FileText,
  CheckCircle2,
  X,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./AddRooms.css";

const AMENITIES = [
  "AC",
  "WiFi",
  "TV",
  "Room Service",
  "Parking",
  "Breakfast",
  "Hot Water",
  "Laundry",
];

const INITIAL_FORM = {
  title: "",
  description: "",
  location: "Srikhetra Guest House, Puri, Odisha",
  checkIn: "",
  checkOut: "",
  price: "",
  discountPrice: "",
  amenities: [],
};

const AddRooms = ({ onSave }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("id");

  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImage, setExistingImage] = useState(false);
  const [removedExistingImage, setRemovedExistingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!editId) {
      setForm(INITIAL_FORM);
      setImageFile(null);
      setImagePreview("");
      setExistingImage(false);
      setRemovedExistingImage(false);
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
          location: r.location || "",
          checkIn: r.checkIn || "",
          checkOut: r.checkOut || "",
          price: r.price ?? "",
          discountPrice: r.discountPrice ?? "",
          amenities: Array.isArray(r.amenities) ? r.amenities : [],
        });
        setImageFile(null);
        setRemovedExistingImage(false);
        if (r.image) {
          setImagePreview(`${API_BASE}${r.image}`);
          setExistingImage(true);
        } else {
          setImagePreview("");
          setExistingImage(false);
        }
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

  const toggleAmenity = (amenity) => {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity],
    }));
  };

  const processImage = (file) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5MB or less.");
      return;
    }

    if (imagePreview && !existingImage) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setExistingImage(false);
    setRemovedExistingImage(false);
    setError("");
    setSuccess("");
  };

  const handleFileChange = (event) => {
    processImage(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    processImage(event.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    if (imagePreview && !existingImage) URL.revokeObjectURL(imagePreview);
    if (existingImage) setRemovedExistingImage(true);
    setImageFile(null);
    setImagePreview("");
    setExistingImage(false);
  };

  const handleReset = () => {
    if (imagePreview && !existingImage) URL.revokeObjectURL(imagePreview);
    setForm(INITIAL_FORM);
    setImageFile(null);
    setImagePreview("");
    setExistingImage(false);
    setRemovedExistingImage(false);
    setError("");
    setSuccess("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim() || !form.location.trim()) {
      setError("Please complete the room title, description, and location.");
      return;
    }
    if (form.checkIn && form.checkOut && new Date(form.checkOut) <= new Date(form.checkIn)) {
      setError("Check-out date must be later than check-in date.");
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
    if (!imageFile && !existingImage) {
      setError("Please upload a guest house room image.");
      return;
    }

    const fd = new FormData();
    fd.append("title", form.title.trim());
    fd.append("description", form.description.trim());
    fd.append("location", form.location.trim());
    fd.append("checkIn", form.checkIn);
    fd.append("checkOut", form.checkOut);
    fd.append("price", String(Number(form.price)));
    fd.append("discountPrice", String(Number(form.discountPrice || 0)));
    fd.append("finalPrice", String(finalPrice));
    fd.append("amenities", JSON.stringify(form.amenities));

    if (imageFile) {
      fd.append("image", imageFile);
    } else if (editId && removedExistingImage) {
      fd.append("removeImage", "true");
    }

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

      if (typeof onSave === "function") onSave(data.room, imageFile);

      if (editId) {
        setSuccess("Room updated successfully!");
        setTimeout(() => navigate("/admin/rooms/manage"), 750);
      } else {
        setSuccess("Room saved to database successfully!");
        setForm(INITIAL_FORM);
        removeImage();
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
              <label htmlFor="room-description"><FileText /> Description <b>*</b></label>
              <div className="add-room-input-wrap add-room-textarea-wrap">
                <FileText className="add-room-input-icon" size={19} />
                <textarea id="room-description" name="description" value={form.description} onChange={updateField} placeholder="Describe the room, facilities, view, and guest experience..." rows={4} required />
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
              <label htmlFor="room-checkin"><CalendarDays /> Check In</label>
              <div className="add-room-input-wrap">
                <CalendarDays className="add-room-input-icon" size={19} />
                <input id="room-checkin" type="date" name="checkIn" value={form.checkIn} onChange={updateField} />
              </div>
            </div>
            <div className="add-room-field">
              <label htmlFor="room-checkout"><CalendarDays /> Check Out</label>
              <div className="add-room-input-wrap">
                <CalendarDays className="add-room-input-icon" size={19} />
                <input id="room-checkout" type="date" name="checkOut" min={form.checkIn || undefined} value={form.checkOut} onChange={updateField} />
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

          <div className="add-room-grid add-room-media-grid">
            <div className="add-room-field">
              <label><ImagePlus /> Upload Guest House Image <b>*</b></label>
              <input ref={fileInputRef} className="add-room-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
              {imagePreview ? (
                <div className="add-room-image-preview">
                  <img src={imagePreview} alt="Room preview" />
                  <div className="add-room-image-info">
                    <strong>{imageFile?.name || "Current room image"}</strong>
                    <span>{imageFile ? "Image ready to upload" : "Saved in database"}</span>
                  </div>
                  <button type="button" onClick={removeImage} aria-label="Remove image"><X size={18} /></button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`add-room-upload-zone ${dragActive ? "is-dragging" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                >
                  <UploadCloud size={37} />
                  <strong>Click to upload image</strong>
                  <span>or drag and drop your room photo</span>
                  <small>JPG, PNG or WebP · Maximum 5MB</small>
                </button>
              )}
            </div>

            <div className="add-room-field">
              <label><Star /> Room Amenities</label>
              <div className="add-room-amenities">
                {AMENITIES.map((amenity) => (
                  <label className={`add-room-amenity ${form.amenities.includes(amenity) ? "is-checked" : ""}`} key={amenity}>
                    <input type="checkbox" checked={form.amenities.includes(amenity)} onChange={() => toggleAmenity(amenity)} />
                    <span className="add-room-custom-check"><CheckCircle2 size={15} /></span>
                    {amenity}
                  </label>
                ))}
              </div>
              <p className="add-room-hint">Select all facilities available in this room.</p>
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
