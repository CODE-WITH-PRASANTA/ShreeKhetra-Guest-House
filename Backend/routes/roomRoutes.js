import express from "express";
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  toggleRoomFeature,
  toggleRoomOffer,
  deleteRoom,
} from "../controllers/roomController.js";
import { uploadRoomImages, processRoomImages } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getRooms);
router.get("/:id", getRoomById);
router.post("/", uploadRoomImages, processRoomImages, createRoom);
router.put("/:id", uploadRoomImages, processRoomImages, updateRoom);
router.patch("/:id/feature", toggleRoomFeature);
router.patch("/:id/offer", toggleRoomOffer);
router.delete("/:id", deleteRoom);

export default router;
