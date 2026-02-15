const mongoose = require('mongoose');
const Grid = require('gridfs-stream');

let gfs;
let gridFSBucket;

const initializeGridFS = (db) => {
  gridFSBucket = new mongoose.mongo.GridFSBucket(db, {
    bucketName: 'uploads'
  });

  gfs = Grid(db, mongoose.mongo);
  gfs.collection('uploads');
};

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error('MONGO_URI is missing in environment variables');
  }

  const conn = await mongoose.connect(mongoURI);

  initializeGridFS(conn.connection.db);
  console.log('GridFS initialized');

  console.log(`MongoDB connected: ${conn.connection.host}`);
};

const getGFS = () => gfs;
const getGridFSBucket = () => gridFSBucket;

module.exports = {
  connectDB,
  getGFS,
  getGridFSBucket
};
