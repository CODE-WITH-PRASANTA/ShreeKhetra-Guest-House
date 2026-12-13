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

  const multiUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  }).array("images", 10);

  const saveOptimizedFile = async (file, index = 0) => {
    ensureDir();
    const safeBase =
      path
        .parse(file.originalname)
        .name.toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 40) || defaultBase;

    const filename = `${safeBase}-${Date.now()}-${index}.webp`;
    const outputPath = path.join(uploadDir, filename);

    await sharp(file.buffer)
      .rotate()
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(outputPath);

    return `/uploads/${folderName}/${filename}`;
  };

  const processImage = async (req, _res, next) => {
    if (!req.file) return next();

    try {
      req.uploadedImagePath = await saveOptimizedFile(req.file, 0);
      next();
    } catch (err) {
      next(err);
    }
  };

  const processImages = async (req, _res, next) => {
    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) return next();

    try {
      const paths = [];
      for (let i = 0; i < files.length; i += 1) {
        paths.push(await saveOptimizedFile(files[i], i));
      }
      req.uploadedImagePaths = paths;
      req.uploadedImagePath = paths[0] || "";
      next();
    } catch (err) {
      next(err);
    }
  };

  return { singleUpload, multiUpload, processImage, processImages };
};

const blogUploader = createUploader("blogs", "blog");
const galleryUploader = createUploader("gallery", "photo");
const reviewUploader = createUploader("reviews", "review");
const roomUploader = createUploader("rooms", "room");
const teamUploader = createUploader("team", "member");
const testimonialUploader = createUploader("testimonials", "testimonial");

export const uploadBlogImage = blogUploader.singleUpload;
export const processBlogImage = blogUploader.processImage;

export const uploadGalleryImage = galleryUploader.singleUpload;
export const processGalleryImage = galleryUploader.processImage;

export const uploadReviewImage = reviewUploader.singleUpload;
export const processReviewImage = reviewUploader.processImage;

export const uploadRoomImage = roomUploader.singleUpload;
export const processRoomImage = roomUploader.processImage;
export const uploadRoomImages = roomUploader.multiUpload;
export const processRoomImages = roomUploader.processImages;

export const uploadTeamImage = teamUploader.singleUpload;
export const processTeamImage = teamUploader.processImage;

export const uploadTestimonialImage = testimonialUploader.singleUpload;
export const processTestimonialImage = testimonialUploader.processImage;

export const removeUploadedFile = (relativePath) => {
  if (!relativePath || !relativePath.startsWith("/uploads/")) return;
  const fullPath = path.resolve(relativePath.replace(/^\//, ""));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};
