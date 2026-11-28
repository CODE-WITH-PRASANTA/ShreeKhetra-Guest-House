import fs from "fs";
import path from "path";
import multer from "multer";
import sharp from "sharp";

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed."), false);
  }
};

const createUploader = (folderName, defaultBase = "image") => {
  const uploadDir = path.resolve("uploads", folderName);

  const ensureDir = () => {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
  };

  const singleUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  }).single("image");

  const processImage = async (req, _res, next) => {
    if (!req.file) return next();

    try {
      ensureDir();
      const safeBase =
        path
          .parse(req.file.originalname)
          .name.toLowerCase()
          .replace(/[^a-z0-9-_]/g, "-")
          .replace(/-+/g, "-")
          .slice(0, 40) || defaultBase;

      const filename = `${safeBase}-${Date.now()}.webp`;
      const outputPath = path.join(uploadDir, filename);

      await sharp(req.file.buffer)
        .rotate()
        .resize({ width: 1400, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(outputPath);

      req.uploadedImagePath = `/uploads/${folderName}/${filename}`;
      next();
    } catch (err) {
      next(err);
    }
  };

  return { singleUpload, processImage };
};

const blogUploader = createUploader("blogs", "blog");
const galleryUploader = createUploader("gallery", "photo");
const reviewUploader = createUploader("reviews", "review");
const roomUploader = createUploader("rooms", "room");

export const uploadBlogImage = blogUploader.singleUpload;
export const processBlogImage = blogUploader.processImage;

export const uploadGalleryImage = galleryUploader.singleUpload;
export const processGalleryImage = galleryUploader.processImage;

export const uploadReviewImage = reviewUploader.singleUpload;
export const processReviewImage = reviewUploader.processImage;

export const uploadRoomImage = roomUploader.singleUpload;
export const processRoomImage = roomUploader.processImage;

export const removeUploadedFile = (relativePath) => {
  if (!relativePath || !relativePath.startsWith("/uploads/")) return;
  const fullPath = path.resolve(relativePath.replace(/^\//, ""));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};
