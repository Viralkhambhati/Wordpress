const multer = require('multer');
const fs = require('fs');
const { UPLOAD_DIR } = require('../models/Media');

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.fieldname}-${file.originalname.replace(/\s+/g, '_')}`);
  },
});

const imageFilter = (_req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'), false);
  cb(null, true);
};

const uploadWebsiteImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
});

const uploadMedia = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: imageFilter,
});

module.exports = { uploadWebsiteImage, uploadMedia };