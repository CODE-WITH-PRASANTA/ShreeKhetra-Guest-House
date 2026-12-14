import mongoose from "mongoose";
import Room from "../models/Room.js";
import { removeUploadedFile } from "../middleware/upload.js";

const slugifyTitle = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const parseJsonArray = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const parseAmenities = (raw) => {
  const arr = parseJsonArray(raw);
  if (arr.length) return arr.map((a) => String(a).trim()).filter(Boolean);
  if (typeof raw === "string" && raw.trim()) {
    return raw
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
  }
  return [];
};

const parseFaqs = (raw) =>
  parseJsonArray(raw)
    .map((item) => ({
      question: String(item?.question || "").trim(),
      answer: String(item?.answer || "").trim(),
    }))
    .filter((item) => item.question && item.answer);

const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();

const cleanupPaths = (paths = []) => {
  paths.forEach((p) => removeUploadedFile(p));
};

export const getRooms = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All Status") {
      filter.status = req.query.status;
    }
    if (req.query.isOffer === "true") {
      filter.isOffer = true;
    }
    if (req.query.featured === "true") {
      filter.featured = true;
    }

    const rooms = await Room.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch rooms." });
  }
};

export const getRoomById = async (req, res) => {
  try {
    const param = String(req.params.id || "").trim();
    let room = null;

    if (mongoose.Types.ObjectId.isValid(param)) {
      room = await Room.findById(param).lean();
    }

    if (!room) {
      const targetSlug = slugifyTitle(decodeURIComponent(param));
      const allRooms = await Room.find().lean();
      room =
        allRooms.find((r) => slugifyTitle(r.title) === targetSlug) || null;
    }

    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch room." });
  }
};

export const createRoom = async (req, res) => {
  const uploadedPaths = Array.isArray(req.uploadedImagePaths)
    ? req.uploadedImagePaths
    : req.uploadedImagePath
      ? [req.uploadedImagePath]
      : [];

  try {
    const {
      title,
      description,
      specification = "",
      location,
      checkIn = "12:00",
      checkOut = "11:00",
      maxPersons = 2,
      totalRooms = 1,
      price,
      discountPrice = 0,
      amenities,
      faqs,
      status = "Active",
    } = req.body;

    if (!title?.trim() || !stripHtml(description) || !location?.trim()) {
      cleanupPaths(uploadedPaths);
      return res.status(400).json({
        message: "Room title, description, and location are required.",
      });
    }

    const numericPrice = Number(price);
    const numericDiscount = Math.max(0, Number(discountPrice) || 0);
    if (!numericPrice || numericPrice <= 0) {
      cleanupPaths(uploadedPaths);
      return res.status(400).json({ message: "Valid room price is required." });
    }

    const parsedMaxPersons = Math.min(20, Math.max(1, Number(maxPersons) || 2));
    const parsedTotalRooms = Math.min(500, Math.max(1, Number(totalRooms) || 1));
    const finalPrice = Math.max(0, numericPrice - numericDiscount);

    const room = await Room.create({
      title: title.trim(),
      description: description.trim(),
      specification: String(specification || "").trim(),
      location: location.trim(),
      checkIn: checkIn || "12:00",
      checkOut: checkOut || "11:00",
      maxPersons: parsedMaxPersons,
      totalRooms: parsedTotalRooms,
      price: numericPrice,
      discountPrice: numericDiscount,
      finalPrice,
      amenities: parseAmenities(amenities),
      faqs: parseFaqs(faqs),
      images: uploadedPaths,
      image: uploadedPaths[0] || "",
      status: status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json({ message: "Room saved successfully!", room });
  } catch (err) {
    cleanupPaths(uploadedPaths);
    res.status(500).json({ message: err.message || "Failed to create room." });
  }
};

export const updateRoom = async (req, res) => {
  const uploadedPaths = Array.isArray(req.uploadedImagePaths)
    ? req.uploadedImagePaths
    : req.uploadedImagePath
      ? [req.uploadedImagePath]
      : [];

  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      cleanupPaths(uploadedPaths);
      return res.status(404).json({ message: "Room not found." });
    }

    const {
      title,
      description,
      specification,
      location,
      checkIn,
      checkOut,
      maxPersons,
      totalRooms,
      price,
      discountPrice,
      amenities,
      faqs,
      existingImages,
      status,
      removeImage,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        cleanupPaths(uploadedPaths);
        return res.status(400).json({ message: "Room title cannot be empty." });
      }
      room.title = title.trim();
    }
    if (description !== undefined) room.description = description.trim();
    if (specification !== undefined) {
      room.specification = String(specification || "").trim();
    }
    if (location !== undefined) room.location = location.trim();
    if (checkIn !== undefined) room.checkIn = checkIn;
    if (checkOut !== undefined) room.checkOut = checkOut;
    if (maxPersons !== undefined) {
      room.maxPersons = Math.min(20, Math.max(1, Number(maxPersons) || 2));
    }
    if (totalRooms !== undefined) {
      room.totalRooms = Math.min(500, Math.max(1, Number(totalRooms) || 1));
    }
    if (price !== undefined) room.price = Math.max(0, Number(price) || 0);
    if (discountPrice !== undefined) {
      room.discountPrice = Math.max(0, Number(discountPrice) || 0);
    }
    room.finalPrice = Math.max(0, room.price - room.discountPrice);

    if (amenities !== undefined) room.amenities = parseAmenities(amenities);
    if (faqs !== undefined) room.faqs = parseFaqs(faqs);
    if (status !== undefined) {
      room.status = status === "Inactive" ? "Inactive" : "Active";
    }

    const prevImages = Array.from(
      new Set([
        ...(Array.isArray(room.images) ? room.images : []),
        ...(room.image ? [room.image] : []),
      ].filter(Boolean))
    );

    if (existingImages !== undefined || uploadedPaths.length > 0 || removeImage === "true") {
      const keptImages =
        existingImages !== undefined
          ? parseJsonArray(existingImages).map((p) => String(p).trim()).filter(Boolean)
          : removeImage === "true"
            ? []
            : prevImages;

      const nextImages = [...keptImages, ...uploadedPaths];
      const removed = prevImages.filter((oldPath) => !nextImages.includes(oldPath));
      cleanupPaths(removed);

      room.images = nextImages;
      room.image = nextImages[0] || "";
    }

    await room.save();
    res.json({ message: "Room updated successfully!", room });
  } catch (err) {
    cleanupPaths(uploadedPaths);
    res.status(500).json({ message: err.message || "Failed to update room." });
  }
};

export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    const allImages = Array.from(
      new Set([
        ...(Array.isArray(room.images) ? room.images : []),
        ...(room.image ? [room.image] : []),
      ].filter(Boolean))
    );
    cleanupPaths(allImages);
    res.json({ message: "Room deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete room." });
  }
};

export const toggleRoomFeature = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    room.featured = !room.featured;
    await room.save();
    res.json({
      message: `Room ${room.featured ? "marked as featured" : "removed from featured"}.`,
      room,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to toggle featured status." });
  }
};

export const toggleRoomOffer = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    room.isOffer = !room.isOffer;
    await room.save();
    res.json({
      message: `Room ${room.isOffer ? "added to offers" : "removed from offers"}.`,
      room,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to toggle offer status." });
  }
};
