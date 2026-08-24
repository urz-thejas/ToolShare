const express = require('express');
const router = express.Router();
const { upload, cloudinaryConfigured } = require('../config/cloudinary');
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/upload/image
 * @desc    Upload single image to Cloudinary (or local uploads folder)
 * @access  Private
 */
router.post('/image', protect, (req, res, next) => {
  // Run multer as middleware manually so we can return structured errors
  upload.single('image')(req, res, (err) => {
    if (err) {
      // Multer-level errors (file type, file size, etc.)
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ message: 'File too large. Maximum size is 10 MB.' });
      }
      if (err.message && err.message.startsWith('Invalid image type')) {
        return res.status(415).json({ message: err.message });
      }
      // Cloudinary upload errors
      console.error('[Upload] Cloudinary upload error:', err.message || err);
      return res.status(500).json({ message: 'Cloudinary upload failed: ' + (err.message || 'Unknown error') });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image file provided. Send a multipart/form-data request with field name "image".' });
      }

      let url;
      if (cloudinaryConfigured) {
        // multer-storage-cloudinary sets req.file.path = secure_url
        url = req.file.path;
        if (!url) {
          console.error('[Upload] Cloudinary returned no URL. req.file:', req.file);
          return res.status(500).json({ message: 'Cloudinary upload succeeded but returned no URL.' });
        }
      } else {
        // Local disk fallback — build absolute URL from request host
        const host = req.protocol + '://' + req.get('host');
        url = `${host}/uploads/${req.file.filename}`;
        console.warn('[Upload] Using local disk fallback URL:', url, '— Set real Cloudinary credentials in server/.env for persistent cloud storage.');
      }

      console.log('[Upload] Image uploaded successfully:', url);
      res.json({ url });
    } catch (error) {
      next(error);
    }
  });
});

/**
 * @route   DELETE /api/upload/image
 * @desc    Delete image from Cloudinary by public_id
 * @access  Private
 */
router.delete('/image', protect, async (req, res, next) => {
  try {
    if (!cloudinaryConfigured) {
      return res.status(501).json({ message: 'Image deletion is not available without Cloudinary configured.' });
    }
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ message: 'publicId is required to delete an image.' });
    }
    const { cloudinary } = require('../config/cloudinary');
    await cloudinary.uploader.destroy(publicId);
    res.json({ message: 'Image deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

