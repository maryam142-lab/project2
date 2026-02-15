const express = require('express');
const dotenv = require('dotenv');

const { connectDB } = require('./config/db');
const fileRoutes = require('./routes/fileRoutes');
const errorHandler = require('./utils/errorHandler');

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.static('public'));
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'File uploader API is running' });
});

app.use('/api/files', fileRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
})();
