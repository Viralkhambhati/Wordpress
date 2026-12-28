const express = require('express');
const multer = require('multer');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { create: createMedia, findById, findByUser, findAll, remove } = require('../models/Media');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, require('../models/Media').UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.fieldname}-${file.originalname.replace(/\s+/g, '_')}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'), false);
  cb(null, true);
}});

router.post('/', authenticate, upload.single('image'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const media = createMedia({ userId: req.user.id, filename: req.file.filename, originalName: req.file.originalname, url: `/uploads/${req.file.filename}`, size: req.file.size, mimeType: req.file.mimetype });
    res.status(201).json(media);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', authenticate, (req, res) => {
  const { userId } = req.query;
  const id = userId || req.user.id;
  if (req.user.role !== 'admin' && id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  res.json(findByUser(id));
});

router.get('/:id', authenticate, (req, res) => {
  const m = findById(req.params.id);
  if (!m) return res.status(404).json({ error: 'Media not found' });
  if (m.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  res.json(m);
});

router.delete('/:id', authenticate, (req, res) => {
  const m = findById(req.params.id);
  if (!m) return res.status(404).json({ error: 'Media not found' });
  if (m.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  remove(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
