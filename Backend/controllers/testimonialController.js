import Testimonial from "../models/Testimonial.js";
import { removeUploadedFile } from "../middleware/upload.js";

const parseRating = (val, fallback = 5) => {
  if (val === undefined || val === null || val === "") return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(5, Math.max(1, Math.round(num)));
};

export const getTestimonials = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") {
      filter.isActive = true;
    }
    const testimonials = await Testimonial.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ testimonials });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch testimonials." });
  }
};

export const createTestimonial = async (req, res) => {
  try {
    const { name, role, message, rating, isActive } = req.body;

    if (!name?.trim() || !role?.trim() || !message?.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res
        .status(400)
        .json({ message: "Client name, role/label, and feedback message are required." });
    }

    if (!req.uploadedImagePath) {
      return res.status(400).json({ message: "Client photo is required." });
    }

    const testimonial = await Testimonial.create({
      name: name.trim(),
      role: role.trim(),
      message: message.trim(),
      rating: parseRating(rating, 5),
      image: req.uploadedImagePath,
      isActive: isActive === undefined ? true : isActive === "true" || isActive === true,
    });

    res.status(201).json({ message: "Testimonial added successfully!", testimonial });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to create testimonial." });
  }
};

export const updateTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ message: "Testimonial not found." });
    }

    const { name, role, message, rating, isActive } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Client name cannot be empty." });
      }
      testimonial.name = name.trim();
    }

    if (role !== undefined) {
      if (!role.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Role/label cannot be empty." });
      }
      testimonial.role = role.trim();
    }

    if (message !== undefined) {
      if (!message.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Feedback message cannot be empty." });
      }
      testimonial.message = message.trim();
    }

    if (rating !== undefined) {
      testimonial.rating = parseRating(rating, testimonial.rating);
    }

    if (isActive !== undefined) {
      testimonial.isActive = isActive === "true" || isActive === true;
    }

    if (req.uploadedImagePath) {
      removeUploadedFile(testimonial.image);
      testimonial.image = req.uploadedImagePath;
    }

    await testimonial.save();
    res.json({ message: "Testimonial updated successfully!", testimonial });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update testimonial." });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found." });
    }

    removeUploadedFile(testimonial.image);
    res.json({ message: "Testimonial deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete testimonial." });
  }
};
