
require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const ensureSettings = require('./utils/ensureSettings');
const ensureBranchAdmin = require('./utils/ensureBranchAdmin');
const mongoSanitize = require('./utils/mongoSanitize');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const ApiError = require('./utils/ApiError');
const { uploadDir } = require('./middleware/uploadMiddleware');

const authRoutes = require('./routes/authRoutes');
const programRoutes = require('./routes/programRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const eventRoutes = require('./routes/eventRoutes');
const newsRoutes = require('./routes/newsRoutes');
const impactRoutes = require('./routes/impactRoutes');
const messageRoutes = require('./routes/messageRoutes');
const userRoutes = require('./routes/userRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const statsRoutes = require('./routes/statsRoutes');
const websiteAnalyticsRoutes = require('./routes/websiteAnalyticsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const developerTeamRoutes = require('./routes/developerTeamRoutes');

if (!process.env.JWT_SECRET) {
  console.error('[startup] JWT_SECRET is missing. Copy backend/.env.example to backend/.env and configure it.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin) return callback(null, true);

      const isLocalDev =
        process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

      if (allowedOrigins.includes(origin) || isLocalDev) return callback(null, true);

      return callback(new ApiError(403, `Origin ${origin} is not allowed by CORS.`));
    },
  })
);

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(mongoSanitize);

app.use(
  '/uploads',
  express.static(uploadDir, {
    maxAge: '30d',
    immutable: true,
    fallthrough: true,
    setHeaders(res) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/impact', impactRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/website-analytics', websiteAnalyticsRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/developers', developerTeamRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    await connectDB();
    await ensureSettings();
    await ensureBranchAdmin();

    const server = app.listen(PORT, () => {
      console.log(`[server] API running at http://localhost:${PORT}`);
      console.log(`[server] Health check: http://localhost:${PORT}/api/health`);
      console.log(`[server] Uploads folder: ${uploadDir}`);
    });

    const shutdown = (signal) => {
      console.log(`\n[server] ${signal} received. Closing server...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[startup] Failed to start server:', error.message);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('[process] Unhandled rejection:', reason);
});

start();
