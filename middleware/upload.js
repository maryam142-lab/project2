const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'application/pdf'
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || '').toLowerCase();

    if (extension === '.exe') {
      const error = new Error('Invalid file type');
      error.statusCode = 400;
      return cb(error);
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('Invalid file type');
      error.statusCode = 400;
      return cb(error);
    }

    return cb(null, true);
  }
});

module.exports = upload;
