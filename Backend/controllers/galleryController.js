import Gallery from "../models/Gallery.js";
import { removeUploadedFile } from "../middleware/upload.js";

export const getGalleryPhotos = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "all") {
      filter.category = req.query.category;
    }

    const photos = await Gallery.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ photos });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch gallery photos." });
  }
};

export const createGalleryPhoto = async (req, res) => {
  try {
    const { title, category, location } = req.body;

    if (!title?.trim() || !category?.trim() || !location?.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Title, category, and location are required." });
    }

    if (!req.uploadedImagePath) {
      return res.status(400).json({ message: "Gallery image is required." });
    }

    const photo = await Gallery.create({
      title: title.trim(),
      category: category.trim(),
      location: location.trim(),
      image: req.uploadedImagePath,
    });

    res.status(201).json({ message: "Photograph added to gallery successfully!", photo });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to save photograph." });
  }
};

export const updateGalleryPhoto = async (req, res) => {
  try {
    const photo = await Gallery.findById(req.params.id);
    if (!photo) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ message: "Photograph not found." });
    }

    const { title, category, location } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Title cannot be empty." });
      }
      photo.title = title.trim();
    }
    if (category !== undefined) photo.category = category.trim();
    if (location !== undefined) photo.location = location.trim();

    if (req.uploadedImagePath) {
      removeUploadedFile(photo.image);
      photo.image = req.uploadedImagePath;
    }

    await photo.save();
    res.json({ message: "Photograph updated successfully!", photo });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update photograph." });
  }
};

export const deleteGalleryPhoto = async (req, res) => {
  try {
    const photo = await Gallery.findByIdAndDelete(req.params.id);
    if (!photo) {
      return res.status(404).json({ message: "Photograph not found." });
    }

    removeUploadedFile(photo.image);
    res.json({ message: "Photograph deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete photograph." });
  }
};
