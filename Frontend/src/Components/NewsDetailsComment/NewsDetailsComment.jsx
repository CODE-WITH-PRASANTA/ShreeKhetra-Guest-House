import React, { useState, useEffect, useRef } from "react";
import { API_BASE } from "../../config/api";
import "./NewsDetailsComment.css";

const formatCommentDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const NewsDetailsComment = ({ selectedBlog = null, onCommentAdded }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const formRef = useRef(null);
  const messageRef = useRef(null);
  const sectionRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [selectedBlog?._id]);

  if (!selectedBlog) return null;

  const comments = (selectedBlog.comments || []).filter(
    (c) => c.status === "published"
  );

  const handleReply = (comment) => {
    setReplyTo(comment);
    messageRef.current?.focus();

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFeedback({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    if (trimmedMessage.length < 3) {
      setFeedback({ type: "error", text: "Please enter a comment (at least 3 characters)." });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const res = await fetch(
        `${API_BASE}/api/blogs/${selectedBlog._id}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: replyTo
              ? `Replying to ${replyTo.name}: ${trimmedMessage}`
              : trimmedMessage,
            replyTo: replyTo?.name || null,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to post comment.");

      onCommentAdded?.(selectedBlog._id, data.comments);
      setName("");
      setEmail("");
      setMessage("");
      setReplyTo(null);
      setFeedback({
        type: "success",
        text: data.message || "Comment submitted for review! It will appear once published by the admin.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not submit comment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`news-comment-section ${
        isVisible ? "news-comment-visible" : ""
      }`}
      ref={sectionRef}
    >
      <div className="news-comment-container">
        <div className="news-comment-heading">
          <h2>Popular Comments ({comments.length})</h2>
        </div>

        <div className="news-comment-list">
          {comments.length > 0 ? (
            comments.map((comment, index) => (
              <article
                className="news-comment-item"
                key={comment._id || index}
                style={{
                  animationDelay: `${index * 0.12}s`,
                }}
              >
                <div className="news-comment-avatar">
                  <span>{comment.name.charAt(0).toUpperCase()}</span>
                </div>

                <div className="news-comment-content">
                  <div className="news-comment-top">
                    <div className="news-comment-author">
                      <h3>{comment.name}</h3>
                      <span>{formatCommentDate(comment.createdAt)}</span>
                    </div>

                    <button
                      type="button"
                      className="news-comment-reply"
                      onClick={() => handleReply(comment)}
                    >
                      REPLY
                    </button>
                  </div>

                  <p>{comment.message}</p>
                </div>
              </article>
            ))
          ) : (
            <p style={{ color: "#666", margin: "8px 0 12px" }}>
              No published comments yet. Be the first to share your thoughts.
            </p>
          )}
        </div>

        {/* Leave a Reply */}
        <div className="news-comment-form-area" ref={formRef}>
          <h2>Leave a Reply</h2>

          {replyTo && (
            <div className="news-comment-reply-notice">
              <span>
                Replying to <strong>{replyTo.name}</strong>
              </span>

              <button type="button" onClick={() => setReplyTo(null)}>
                Cancel
              </button>
            </div>
          )}

          <form className="news-comment-form" onSubmit={handleSubmit}>
            <div className="news-comment-input-row">
              <input
                type="text"
                placeholder="Name"
                aria-label="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Email"
                aria-label="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <textarea
              ref={messageRef}
              placeholder="Message"
              aria-label="Your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows="5"
            />

            {feedback.text && (
              <p
                role="status"
                style={{
                  margin: 0,
                  padding: "10px 14px",
                  borderRadius: "10px",
                  fontSize: "13.5px",
                  fontWeight: 600,
                  background: feedback.type === "error" ? "#fef2f2" : "#f0fdf4",
                  color: feedback.type === "error" ? "#dc2626" : "#15803d",
                  border:
                    feedback.type === "error"
                      ? "1px solid #fecaca"
                      : "1px solid #bbf7d0",
                }}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              className="news-comment-submit"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : replyTo
                  ? "Submit Reply"
                  : "Submit Comment"}
              <span className="news-comment-submit-arrow">→</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default NewsDetailsComment;
