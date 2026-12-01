import express from "express";
import {
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/teamController.js";
import { uploadTeamImage, processTeamImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getTeamMembers);
router.post("/", uploadTeamImage, processTeamImage, createTeamMember);
router.put("/:id", uploadTeamImage, processTeamImage, updateTeamMember);
router.delete("/:id", deleteTeamMember);

export default router;
