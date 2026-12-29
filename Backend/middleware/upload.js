import path from "path";
import multer from "multer";
import sharp from "sharp";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

let r2Client = null;

const getR2Config = () => {
  const accountId = (process.env.R2_ACCOUNT_ID || "").trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
  const bucket = (process.env.R2_BUCKET || "").trim();
  const publicUrl = (process.env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    throw new Error(
      "Missing Cloudflare R2 configuration. Check R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, and R2_PUBLIC_URL in Backend/.env."
    );
  }

  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  return { client: r2Client, bucket, publicUrl };
};

const storage = multer.memoryStorage();

const IMAGE_EXT_RE =
  /\.(jpe?g|png|webp|gif|bmp|svg|avif|heic|heif|tiff?|ico|jfif)$/i;

const fileFilter = (_req, file, cb) => {
  const isImage =
    (file.mimetype && file.mimetype.startsWith("image/")) ||
    IMAGE_EXT_RE.test(file.originalname || "");
  const isPdf =
    file.mimetype === "application/pdf" ||
    /\.pdf$/i.test(file.originalname || "");

  if (isImage || isPdf) {
    cb(null, true);
  } else {
    cb(new Error("Only image files and PDF documents are allowed."), false);
  }
};

const createUploader = (folderName, defaultBase = "image") => {
  const singleUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 },
  }).single("image");

  const multiUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  }).array("images", 10);

  const uploadBufferToR2 = async (file, index = 0) => {
    const { client, bucket, publicUrl } = getR2Config();
    const safeBase =
      path
        .parse(file.originalname || defaultBase)
        .name.toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || defaultBase;

    const timestamp = `${Date.now()}${index > 0 ? `-${index}` : ""}`;
    const isPdf = file.mimetype === "application/pdf";

    let bodyBuffer;
    let contentType;
    let filename;

    if (isPdf) {
      bodyBuffer = file.buffer;
      contentType = "application/pdf";
      filename = `${timestamp}-${safeBase}.pdf`;
    } else {
      try {
        bodyBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        contentType = "image/webp";
        filename = `${timestamp}-${safeBase}.webp`;
      } catch {
        const origExt =
          path.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "") ||
          ".bin";
        bodyBuffer = file.buffer;
        contentType = file.mimetype || "application/octet-stream";
        filename = `${timestamp}-${safeBase}${origExt}`;
      }
    }

    const key = `uploads/${folderName}/${filename}`;

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bodyBuffer,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    return `${publicUrl}/${key}`;
  };

  const processImage = async (req, _res, next) => {
    if (!req.file) return next();

    try {
      req.uploadedImagePath = await uploadBufferToR2(req.file, 0);
      next();
    } catch (err) {
      next(err);
    }
  };

  const processImages = async (req, _res, next) => {
    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) return next();

    try {
      const urls = [];
      for (let i = 0; i < files.length; i += 1) {
        urls.push(await uploadBufferToR2(files[i], i));
      }
      req.uploadedImagePaths = urls;
      req.uploadedImagePath = urls[0] || "";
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
const userAvatarUploader = createUploader("users", "avatar");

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

export const uploadUserAvatar = userAvatarUploader.singleUpload;
export const processUserAvatar = userAvatarUploader.processImage;

export const extractR2Key = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return "";
  const trimmed = fileUrl.trim();
  if (!trimmed) return "";

  const publicUrl = (process.env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");
  if (publicUrl && trimmed.startsWith(publicUrl)) {
    const stripped = trimmed.slice(publicUrl.length).replace(/^\/+/, "");
    if (stripped.startsWith("uploads/")) return stripped;
  }

  const uploadsIdx = trimmed.indexOf("/uploads/");
  if (uploadsIdx !== -1) {
    return trimmed.slice(uploadsIdx + 1);
  }

  if (trimmed.startsWith("uploads/")) {
    return trimmed;
  }

  return "";
};

export const removeUploadedFile = async (fileUrl) => {
  const key = extractR2Key(fileUrl);
  if (!key) return;

  try {
    const { client, bucket } = getR2Config();
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
  } catch (err) {
    console.error(`Failed to delete R2 object (${key}):`, err.message);
  }
};
