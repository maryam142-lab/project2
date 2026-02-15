const mongoose = require('mongoose');

const { getGridFSBucket } = require('../config/db');

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getBucketOrThrow = () => {
  const bucket = getGridFSBucket();

  if (!bucket) {
    throw createHttpError(500, 'GridFS not initialized yet');
  }

  return bucket;
};

const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(createHttpError(400, 'No file uploaded'));
    }

    const bucket = getBucketOrThrow();
    const uploadStream = bucket.openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype
    });

    uploadStream.on('error', (error) => next(error));

    uploadStream.on('finish', () => {
      res.status(201).json({
        fileId: uploadStream.id.toString(),
        filename: req.file.originalname,
        size: req.file.size
      });
    });

    uploadStream.end(req.file.buffer);
  } catch (error) {
    next(error);
  }
};

const getAllFiles = async (req, res, next) => {
  try {
    const bucket = getBucketOrThrow();
    const files = await bucket.find({}).toArray();

    if (!files || files.length === 0) {
      return next(createHttpError(404, 'No files found'));
    }

    return res.status(200).json(files);
  } catch (error) {
    next(error);
  }
};

const getFileById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid ObjectId'));
    }

    const fileId = new mongoose.Types.ObjectId(id);
    const bucket = getBucketOrThrow();
    const files = await bucket.find({ _id: fileId }).toArray();

    if (!files || files.length === 0) {
      return next(createHttpError(404, 'File not found'));
    }

    res.set('Content-Type', files[0].contentType || 'application/octet-stream');
    const readStream = bucket.openDownloadStream(fileId);

    readStream.on('error', (error) => next(error));
    readStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

const deleteFileById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid ObjectId'));
    }

    const fileId = new mongoose.Types.ObjectId(id);
    const bucket = getBucketOrThrow();
    const files = await bucket.find({ _id: fileId }).toArray();

    if (!files || files.length === 0) {
      return next(createHttpError(404, 'File not found'));
    }

    await bucket.delete(fileId);
    return res.status(200).json({ message: 'File deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile,
  getAllFiles,
  getFileById,
  deleteFileById
};
