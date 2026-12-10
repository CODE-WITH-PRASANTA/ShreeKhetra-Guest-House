import Room from "../models/Room.js";
import { removeUploadedFile } from "../middleware/upload.js";

const parseAmenities = (raw) => {
  if (Array.isArray(raw)) return raw.map((a) => String(a).trim()).filter(Boolean);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((a) => String(a).trim()).filter(Boolean);
      }
    } catch {
      return raw
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);
    }
  }
  return [];
};

export const getRooms = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All Status") {
      filter.status = req.query.status;
    }

    const rooms = await Room.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch rooms." });
  }
};

export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).lean();
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch room." });
  }
};

export const createRoom = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      checkIn = "",
      checkOut = "",
      price,
      discountPrice = 0,
      amenities,
      status = "Active",
    } = req.body;

    if (!title?.trim() || !description?.trim() || !location?.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({
        message: "Room title, description, and location are required.",
      });
    }

    const numericPrice = Number(price);
    const numericDiscount = Math.max(0, Number(discountPrice) || 0);
    if (!numericPrice || numericPrice <= 0) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Valid room price is required." });
    }

    const finalPrice = Math.max(0, numericPrice - numericDiscount);

    const room = await Room.create({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      checkIn,
      checkOut,
      price: numericPrice,
      discountPrice: numericDiscount,
      finalPrice,
      amenities: parseAmenities(amenities),
      image: req.uploadedImagePath || "",
      status: status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json({ message: "Room saved successfully!", room });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to create room." });
  }
};

export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ message: "Room not found." });
    }

    const {
      title,
      description,
      location,
      checkIn,
      checkOut,
      price,
      discountPrice,
      amenities,
      status,
      removeImage,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Room title cannot be empty." });
      }
      room.title = title.trim();
    }
    if (description !== undefined) room.description = description.trim();
    if (location !== undefined) room.location = location.trim();
    if (checkIn !== undefined) room.checkIn = checkIn;
    if (checkOut !== undefined) room.checkOut = checkOut;
    if (price !== undefined) room.price = Math.max(0, Number(price) || 0);
    if (discountPrice !== undefined) {
      room.discountPrice = Math.max(0, Number(discountPrice) || 0);
    }
    room.finalPrice = Math.max(0, room.price - room.discountPrice);

    if (amenities !== undefined) room.amenities = parseAmenities(amenities);
    if (status !== undefined) {
      room.status = status === "Inactive" ? "Inactive" : "Active";
    }

    if (req.uploadedImagePath) {
      removeUploadedFile(room.image);
      room.image = req.uploadedImagePath;
    } else if (removeImage === "true") {
      removeUploadedFile(room.image);
      room.image = "";
    }

    await room.save();
    res.json({ message: "Room updated successfully!", room });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update room." });
  }
};

export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    removeUploadedFile(room.image);
    res.json({ message: "Room deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete room." });
  }
};
