const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const env = require('./config/env');
const logger = require('./config/logger');
const { apiRateLimiter } = require('./middleware/rateLimiter');
const { verifyCsrf } = require('./middleware/csrf');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const usersRoutes = require('./modules/users/users.routes');
const postsRoutes = require('./modules/posts/posts.routes');
const projectsRoutes = require('./modules/projects/projects.routes');
const membersRoutes = require('./modules/members/members.routes');
const vacanciesRoutes = require('./modules/vacancies/vacancies.routes');
const applicationsRoutes = require('./modules/applications/applications.routes');
const volunteersRoutes = require('./modules/volunteers/volunteers.routes');
const contactsRoutes = require('./modules/contacts/contacts.routes');
const mediaRoutes = require('./modules/media/media.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const metaRoutes = require('./modules/meta/meta.routes');

const app = express();

// Trust proxy for Render / Railway / reverse proxies (required for secure cookies & rate-limit IP)
app.set('trust proxy', 1);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// Strict CORS configuration using trusted origins
const allowedOrigins = new Set([...env.corsOrigins, env.clientOrigin]);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      logger.warn('Blocked CORS origin', { origin });
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

// Body parsers with payload size limits
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// HTTP request logging
if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// Serve local uploaded media (used when Cloudinary env vars are not configured in local dev)
const localUploadsPath = path.resolve(__dirname, '..', env.localUploadDir);
app.use('/uploads', express.static(localUploadsPath));

// Health check endpoint (unversioned + versioned for hosting platforms)
const healthHandler = (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'kalikamai-youth-society-api',
    version: '2.0.0',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    cloudinaryConfigured: env.isCloudinaryConfigured,
  });
};

app.get('/health', healthHandler);

const apiPrefix = `/api/${env.apiVersion}`;
app.get(`${apiPrefix}/health`, healthHandler);

// Rate limiting & CSRF verification for API routes
app.use(apiPrefix, apiRateLimiter);
app.use(apiPrefix, verifyCsrf);

// Mount versioned REST API modules
app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, usersRoutes);
app.use(`${apiPrefix}/posts`, postsRoutes);
app.use(`${apiPrefix}/projects`, projectsRoutes);
app.use(`${apiPrefix}/members`, membersRoutes);
app.use(`${apiPrefix}/vacancies`, vacanciesRoutes);
app.use(`${apiPrefix}/applications`, applicationsRoutes);
app.use(`${apiPrefix}/volunteers`, volunteersRoutes);
app.use(`${apiPrefix}/contacts`, contactsRoutes);
app.use(`${apiPrefix}/media`, mediaRoutes);
app.use(`${apiPrefix}/admin/dashboard`, dashboardRoutes);
app.use(`${apiPrefix}/meta`, metaRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
