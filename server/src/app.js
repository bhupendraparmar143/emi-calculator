import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import emiRoutes from './routes/emi.routes.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();

// Security & CORS configuration
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5174',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }),
);

// Parse JSON bodies with strict size limit
app.use(express.json({ limit: '10kb' }));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Loan EMI Calculator API is running',
  });
});

// Feature routes
app.use('/api/emi', emiRoutes);

// 404 & centralized error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
