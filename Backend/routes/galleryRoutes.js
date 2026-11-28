import express from "express";
import {
  getGalleryPhotos,
  createGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
} from "../controllers/galleryController.js";
import { uploadGalleryImage, processGalleryImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getGalleryPhotos);
router.post("/", uploadGalleryImage, processGalleryImage, createGalleryPhoto);
router.put("/:id", uploadGalleryImage, processGalleryImage, updateGalleryPhoto);
router.delete("/:id", deleteGalleryPhoto);

export default router;
