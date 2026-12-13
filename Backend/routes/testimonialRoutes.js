import express from "express";
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/testimonialController.js";
import { uploadTestimonialImage, processTestimonialImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getTestimonials);
router.post("/", uploadTestimonialImage, processTestimonialImage, createTestimonial);
router.put("/:id", uploadTestimonialImage, processTestimonialImage, updateTestimonial);
router.delete("/:id", deleteTestimonial);

export default router;
