import express from "express";
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController.js";
import { uploadRoomImage, processRoomImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getRooms);
router.get("/:id", getRoomById);
router.post("/", uploadRoomImage, processRoomImage, createRoom);
router.put("/:id", uploadRoomImage, processRoomImage, updateRoom);
router.delete("/:id", deleteRoom);

export default router;
