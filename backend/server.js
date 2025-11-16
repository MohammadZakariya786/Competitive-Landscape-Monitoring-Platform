require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const competitorRoutes = require('./routes/competitorRoutes');
const updateRoutes = require('./routes/updateRoutes');
const rateLimiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const { scheduleJobs, runScan } = require('./tasks/cronJobs');

const app = express();
app.use(cors());
app.use(express.json());
app.use(rateLimiter);

// connect DB
connectDB(process.env.MONGO_URI);

// routes
app.use('/api/auth', authRoutes);
app.use('/api/competitors', competitorRoutes);
app.use('/api/updates', updateRoutes);

// health route
app.get('/api/health', (req, res) => res.json({ success:true, message: 'OK' }));

// dev-only manual scan trigger (easy testing)
// Allowed only when NODE_ENV !== 'production' to avoid misuse
app.post('/api/scan-now', async (req, res) => {
  if ((process.env.NODE_ENV || 'development') === 'production') {
    return res.status(403).json({ success:false, message: 'Disabled in production' });
  }
  try {
    await runScan();
    return res.json({ success:true, message: 'Scan triggered' });
  } catch (err) {
    console.error('scan-now error', err);
    return res.status(500).json({ success:false, message: 'Scan failed' });
  }
});

// error handling
app.use(errorHandler);

// schedule background jobs
scheduleJobs();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
