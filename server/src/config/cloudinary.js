const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// ─── Validate Cloudinary credentials on startup ────────────────────────────
const PLACEHOLDER_VALUES = ['your-cloud-name', 'your-api-key', 'your-api-secret', '', undefined];

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey    = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const cloudinaryConfigured =
  !PLACEHOLDER_VALUES.includes(cloudName) &&
  !PLACEHOLDER_VALUES.includes(apiKey) &&
  !PLACEHOLDER_VALUES.includes(apiSecret);

if (!cloudinaryConfigured) {
  console.warn(
    '\n⚠️  [Cloudinary] WARNING: Real Cloudinary credentials are NOT set in server/.env.\n' +
    '   CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET are missing or still placeholders.\n' +
    '   Image uploads will fall back to LOCAL disk storage (server/uploads/).\n' +
    '   Local images will NOT persist after server restarts and will not have a public URL.\n' +
    '   Add your real Cloudinary credentials to server/.env to enable cloud image uploads.\n'
  );
} else {
  console.log('[Cloudinary] Credentials found — cloud storage enabled (cloud_name:', cloudName + ')');
}

// ─── Configure cloudinary SDK (safe even with placeholder values) ──────────
cloudinary.config({
  cloud_name: cloudName,
  api_key:    apiKey,
  api_secret: apiSecret,
});

// ─── File filter: only allow image types ──────────────────────────────────
const imageFileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid image type. Only JPEG, PNG, WebP and GIF are allowed.'), false);
  }
};

// ─── Choose storage engine based on whether Cloudinary is configured ────────
let storage;
if (cloudinaryConfigured) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'toolshare',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    },
  });
} else {
  // Local disk fallback — requires server/uploads/ directory to exist
  storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
  });
}

// 10 MB file size limit
const upload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = { cloudinary, upload, cloudinaryConfigured };

