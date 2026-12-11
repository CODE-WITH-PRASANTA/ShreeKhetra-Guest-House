import express from "express";
import {
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  toggleBlogStatus,
  deleteBlog,
  addComment,
  getAllBlogComments,
  updateBlogCommentStatus,
  deleteBlogComment,
} from "../controllers/blogController.js";
import { uploadBlogImage, processBlogImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getBlogs);
router.get("/comments/all", getAllBlogComments);
router.patch("/:blogId/comments/:commentId/status", updateBlogCommentStatus);
router.delete("/:blogId/comments/:commentId", deleteBlogComment);

router.get("/:id", getBlogById);
router.post("/", uploadBlogImage, processBlogImage, createBlog);
router.put("/:id", uploadBlogImage, processBlogImage, updateBlog);
router.patch("/:id/status", toggleBlogStatus);
router.delete("/:id", deleteBlog);
router.post("/:id/comments", addComment);

export default router;
