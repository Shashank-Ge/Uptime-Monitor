require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { startMonitor } = require('./services/monitor');

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    startMonitor();
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
