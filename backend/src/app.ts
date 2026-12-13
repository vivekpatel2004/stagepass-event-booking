
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { eventsRoutes } from './modules/events/events.routes.js';
import { bookingRoutes } from './modules/bookings/bookings.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

export const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin: env.CORS_ORIGIN.split(',').map(v => v.trim()),
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'stagepass-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api', bookingRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
