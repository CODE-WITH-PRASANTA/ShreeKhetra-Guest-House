import React, { useEffect, useRef, useState } from "react";
import {
  Star,
  Send,
  CheckCircle2,
  ImagePlus,
  X,
  MapPin,
  BedDouble,
  Quote,
  MessageSquareHeart,
} from "lucide-react";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./OurClients.css";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const OurClients = ({ showWriteForm = false }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    location: "",
    room: "",
    rating: 5,
    comment: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });
  const photoInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/reviews?status=approved`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.reviews)) {
          setClients(data.reviews);
        }
      } catch {
        if (!cancelled) setClients([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setSubmitStatus({
        type: "error",
        message: "Please select a JPG, PNG, or WebP image.",
      });
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setSubmitStatus({ type: "", message: "" });
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview("");
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  const handleTestimonialSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus({ type: "", message: "" });

    if (!form.name.trim() || form.name.trim().length < 2) {
      setSubmitStatus({
        type: "error",
        message: "Please enter your name (at least 2 characters).",
      });
      return;
    }
    if (!form.comment.trim() || form.comment.trim().length < 8) {
      setSubmitStatus({
        type: "error",
        message: "Please share your experience (at least 8 characters).",
      });
      return;
    }

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("location", form.location.trim());
    fd.append("room", form.room.trim() || "Guest Stay");
    fd.append("role", "Verified Guest");
    fd.append("rating", String(form.rating));
    fd.append("comment", form.comment.trim());
    fd.append("status", "pending");
    if (photoFile) fd.append("image", photoFile);

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit testimonial.");
      }

      setSubmitStatus({
        type: "success",
        message: "Thank you for your testimonial!",
      });
      setForm({ name: "", location: "", room: "", rating: 5, comment: "" });
      clearPhoto();
    } catch (err) {
      setSubmitStatus({
        type: "error",
        message: err.message || "Could not submit testimonial right now.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = clients.length
    ? (
        clients.reduce((sum, c) => sum + (Number(c.rating) || 5), 0) /
        clients.length
      ).toFixed(1)
    : "0.0";

  return (
    <section className="oc-page">
      <div className="oc-container">
        <div className={showWriteForm ? "oc-split" : "oc-single"}>
          {/* LEFT: GUEST TESTIMONIALS */}
          <div className="oc-reviewsCol">
            <div className="oc-reviewsTop">
              <div>
                <h2>Guest Stories &amp; Reviews</h2>
                <p>Verified experiences shared by our valued guests.</p>
              </div>
              <div className="oc-summaryPills">
                <span className="oc-pill is-rating">
                  <Star size={14} fill="#e8892b" color="#e8892b" />
                  <strong>{avgRating}</strong> / 5
                </span>
                <span className="oc-pill is-count">
                  {clients.length}{" "}
                  {clients.length === 1 ? "Review" : "Reviews"}
                </span>
              </div>
            </div>

            {loading ? (
              <div className="oc-empty">Loading guest reviews...</div>
            ) : clients.length === 0 ? (
              <div className="oc-empty">
                <MessageSquareHeart size={32} />
                <p>No published reviews yet. Be the first to share yours!</p>
              </div>
            ) : (
              <div className="oc-cardsList">
                {clients.map((client) => {
                  const starsCount = Math.max(
                    1,
                    Math.min(5, Math.round(client.rating || 5))
                  );
                  const initial = (client.name || "G")
                    .trim()
                    .charAt(0)
                    .toUpperCase();

                  return (
                    <article className="oc-card" key={client._id}>
                      <div className="oc-cardHead">
                        <div className="oc-author">
                          <div className="oc-avatar">
                            {client.photo ? (
                              <img
                                src={resolveMediaUrl(client.photo)}
                                alt={client.name}
                                loading="lazy"
                              />
                            ) : (
                              <span>{initial}</span>
                            )}
                          </div>
                          <div>
                            <h3>{client.name}</h3>
                            <div className="oc-authorMeta">
                              {client.room && (
                                <span>
                                  <BedDouble size={13} /> {client.room}
                                </span>
                              )}
                              {client.location && (
                                <span>
                                  <MapPin size={13} /> {client.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className="oc-starsBadge"
                          aria-label={`${starsCount} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              fill={i < starsCount ? "#e8892b" : "none"}
                              color={i < starsCount ? "#e8892b" : "#cbd5e1"}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="oc-quoteWrap">
                        <Quote size={18} className="oc-quoteIcon" />
                        <p className="oc-comment">{client.comment}</p>
                      </div>

                      {client.reply && (
                        <div className="oc-reply">
                          <strong>Response from SriKshetra Residency:</strong>
                          <p>{client.reply}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: WRITE A TESTIMONIAL */}
          {showWriteForm && (
            <aside className="oc-formCol">
              <div className="oc-formCard">
                <div className="oc-formHead">
                  <span className="oc-formEyebrow">SHARE YOUR EXPERIENCE</span>
                  <h3>Write a Testimonial</h3>
                  <p>
                    Stayed at SriKshetra Residency? Tell future guests about your
                    stay.
                  </p>
                </div>

                <form className="oc-form" onSubmit={handleTestimonialSubmit}>
                  <div className="oc-ratingBox">
                    <span>Your Rating</span>
                    <div className="oc-starPicker">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() =>
                            setForm((p) => ({ ...p, rating: star }))
                          }
                          aria-label={`${star} star`}
                        >
                          <Star
                            size={22}
                            fill={star <= form.rating ? "#e8892b" : "none"}
                            color={star <= form.rating ? "#e8892b" : "#cbd5e1"}
                          />
                        </button>
                      ))}
                      <small>{RATING_LABELS[form.rating]}</small>
                    </div>
                  </div>

                  <div className="oc-formGrid">
                    <label className="oc-field">
                      <span>Full Name *</span>
                      <input
                        type="text"
                        placeholder="Enter your name"
                        value={form.name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, name: e.target.value }))
                        }
                        required
                      />
                    </label>

                    <label className="oc-field">
                      <span>City / Location</span>
                      <input
                        type="text"
                        placeholder="e.g. Bhubaneswar"
                        value={form.location}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, location: e.target.value }))
                        }
                      />
                    </label>

                    <label className="oc-field">
                      <span>Room Stayed In</span>
                      <input
                        type="text"
                        placeholder="e.g. Deluxe AC Room"
                        value={form.room}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, room: e.target.value }))
                        }
                      />
                    </label>

                    <div className="oc-field">
                      <span>Guest Photo (Optional)</span>
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoChange}
                        hidden
                      />
                      {photoPreview ? (
                        <div className="oc-photoPreview">
                          <img src={photoPreview} alt="Guest preview" />
                          <span>{photoFile?.name}</span>
                          <button
                            type="button"
                            onClick={clearPhoto}
                            aria-label="Remove photo"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="oc-photoBtn"
                          onClick={() => photoInputRef.current?.click()}
                        >
                          <ImagePlus size={16} />
                          <span>Choose Photo</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <label className="oc-field">
                    <span>Your Testimonial *</span>
                    <textarea
                      rows={4}
                      placeholder="Share what you loved about your stay..."
                      value={form.comment}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, comment: e.target.value }))
                      }
                      required
                    />
                  </label>

                  {submitStatus.message && (
                    <div
                      className={`oc-alert ${submitStatus.type}`}
                      role="status"
                    >
                      {submitStatus.type === "success" && (
                        <CheckCircle2 size={16} />
                      )}
                      <span>{submitStatus.message}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="oc-submitBtn"
                    disabled={submitting}
                  >
                    <Send size={16} />
                    <span>
                      {submitting ? "Submitting..." : "Submit Testimonial"}
                    </span>
                  </button>
                </form>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
};

export default OurClients;
