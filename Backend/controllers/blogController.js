import mongoose from "mongoose";
import Blog from "../models/Blog.js";
import { removeUploadedFile } from "../middleware/upload.js";

const slugify = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || `blog-${Date.now()}`;

const ensureUniqueSlug = async (baseSlug, excludeId = null) => {
  let candidate = slugify(baseSlug);
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Blog.findOne(query).select("_id").lean();
    if (!existing) return candidate;
    candidate = `${slugify(baseSlug)}-${counter++}`;
  }
};

const parseTags = (rawTags) => {
  if (Array.isArray(rawTags)) return rawTags.map((t) => String(t).trim()).filter(Boolean);
  if (typeof rawTags === "string") {
    try {
      const parsed = JSON.parse(rawTags);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).trim()).filter(Boolean);
      }
    } catch {
      return rawTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }
  return [];
};

export const createBlog = async (req, res) => {
  try {
    const {
      title,
      slug,
      category = "",
      subCategory = "",
      publishDate,
      excerpt = "",
      tags,
      content = "",
      status = "draft",
      author = "By Admin",
    } = req.body;

    if (!title || !title.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Blog title is required." });
    }

    const finalSlug = await ensureUniqueSlug(slug || title);

    const blog = await Blog.create({
      title: title.trim(),
      slug: finalSlug,
      category: category.trim(),
      subCategory: subCategory.trim(),
      publishDate: publishDate || new Date().toISOString().slice(0, 10),
      excerpt: excerpt.trim(),
      tags: parseTags(tags),
      content,
      coverImage: req.uploadedImagePath || "",
      status: status === "published" ? "published" : "draft",
      author: author.trim() || "By Admin",
    });

    res.status(201).json({ message: "Blog created successfully.", blog });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to create blog." });
  }
};

export const getBlogs = async (req, res) => {
  try {
    const { status, category, search, limit } = req.query;
    const filter = {};

    if (status && status !== "all") filter.status = status;
    if (category && category !== "all") filter.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { excerpt: regex }, { category: regex }];
    }

    let query = Blog.find(filter).sort({ publishDate: -1, createdAt: -1 });
    const parsedLimit = Number(limit);
    if (parsedLimit > 0) query = query.limit(parsedLimit);

    const blogs = await query.lean();
    res.json({ blogs });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch blogs." });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };

    const blog = await Blog.findOne(filter);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    if (req.query.view === "true") {
      blog.views += 1;
      await blog.save();
    }

    res.json({ blog });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch blog." });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);

    if (!blog) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ message: "Blog not found." });
    }

    const {
      title,
      slug,
      category,
      subCategory,
      publishDate,
      excerpt,
      tags,
      content,
      status,
      removeImage,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Blog title cannot be empty." });
      }
      blog.title = title.trim();
    }

    if (slug !== undefined || title !== undefined) {
      blog.slug = await ensureUniqueSlug(slug || blog.title, blog._id);
    }

    if (category !== undefined) blog.category = category.trim();
    if (subCategory !== undefined) blog.subCategory = subCategory.trim();
    if (publishDate !== undefined) blog.publishDate = publishDate;
    if (excerpt !== undefined) blog.excerpt = excerpt.trim();
    if (tags !== undefined) blog.tags = parseTags(tags);
    if (content !== undefined) blog.content = content;
    if (status !== undefined) {
      blog.status = status === "published" ? "published" : "draft";
    }

    if (req.uploadedImagePath) {
      removeUploadedFile(blog.coverImage);
      blog.coverImage = req.uploadedImagePath;
    } else if (removeImage === "true") {
      removeUploadedFile(blog.coverImage);
      blog.coverImage = "";
    }

    await blog.save();
    res.json({ message: "Blog updated successfully.", blog });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update blog." });
  }
};

export const toggleBlogStatus = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    blog.status = blog.status === "published" ? "draft" : "published";
    await blog.save();

    res.json({
      message: blog.status === "published" ? "Blog published." : "Blog moved to drafts.",
      blog,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update status." });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    removeUploadedFile(blog.coverImage);
    res.json({ message: "Blog deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete blog." });
  }
};

export const addComment = async (req, res) => {
  try {
    const { name, email, message, replyTo = null } = req.body;
    const cleanName = name?.trim() || "";
    const cleanEmail = email?.trim().toLowerCase() || "";
    const cleanMessage = message?.trim() || "";

    if (cleanName.length < 2) {
      return res.status(400).json({ message: "Please enter a valid name (at least 2 characters)." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (cleanMessage.length < 3) {
      return res.status(400).json({ message: "Comment message must be at least 3 characters." });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    const isDuplicate = blog.comments.some(
      (c) =>
        (c.email || "").toLowerCase() === cleanEmail &&
        (c.message || "").trim().toLowerCase() === cleanMessage.toLowerCase()
    );
    if (isDuplicate) {
      return res.status(409).json({
        message: "Duplicate comment detected. You have already submitted this comment.",
      });
    }

    blog.comments.unshift({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      replyTo,
      status: "draft",
    });

    await blog.save();
    res.status(201).json({
      message: "Comment submitted for review! It will appear once published by the admin.",
      comments: blog.comments.filter((c) => c.status === "published"),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to add comment." });
  }
};

export const getAllBlogComments = async (_req, res) => {
  try {
    const blogs = await Blog.find({ "comments.0": { $exists: true } })
      .select("title slug comments")
      .lean();

    const allComments = [];
    for (const b of blogs) {
      for (const c of b.comments || []) {
        allComments.push({
          ...c,
          blogId: b._id,
          blogTitle: b.title,
          blogSlug: b.slug,
        });
      }
    }

    allComments.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    res.json({ comments: allComments });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch blog comments." });
  }
};

export const updateBlogCommentStatus = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    const comment = blog.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    const requested = req.body?.status;
    comment.status =
      requested === "published" || requested === "draft"
        ? requested
        : comment.status === "published"
          ? "draft"
          : "published";

    await blog.save();
    res.json({
      message:
        comment.status === "published"
          ? "Comment published on blog."
          : "Comment moved to draft.",
      comment: {
        ...comment.toObject(),
        blogId: blog._id,
        blogTitle: blog.title,
        blogSlug: blog.slug,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update comment status." });
  }
};

export const deleteBlogComment = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    const comment = blog.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    comment.deleteOne();
    await blog.save();
    res.json({ message: "Comment deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete comment." });
  }
};
