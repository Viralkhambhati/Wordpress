const multer = require('multer');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const diskStorage = multer.diskStorage({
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
  storage: diskStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
});

const storage = multer.memoryStorage();

const mediaFileFilter = (_req, file, cb) => {
  const allowed = /image\/(jpeg|jpg|png|gif|webp|svg\+xml)|video\/mp4/;
  if (!allowed.test(file.mimetype)) {
    return cb(new Error('Only images (jpg, png, svg, gif, webp) and MP4 videos are allowed'), false);
  }
  cb(null, true);
};

const uploadMedia = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: mediaFileFilter,
});

module.exports = { uploadWebsiteImage, uploadMedia };
