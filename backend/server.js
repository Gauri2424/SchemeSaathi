const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { config, isGeminiConfigured } = require('./config/env');
const { connectDB, isDbConnected } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const schemeRoutes = require('./routes/schemeRoutes');
const aiRoutes = require('./routes/aiRoutes');
const savedSchemeRoutes = require('./routes/savedSchemeRoutes');
const documentRoutes = require('./routes/documentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();

// Security headers
app.use(helmet());

// CORS restricted to configured frontend origin in production
app.use(
  cors({
    origin: config.clientUrl === '*' ? true : [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

// Gentle rate limiting for AI endpoints
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many AI requests. Please wait a minute and try again.' },
});

// Health & transparency status endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SchemeSaathi API',
    dbConnected: isDbConnected(),
    geminiConfigured: isGeminiConfigured(),
    mode: isGeminiConfigured() && isDbConnected() ? 'live' : 'demo',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/saved-schemes', savedSchemeRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/profile', profileRoutes);

// 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`\n[SchemeSaathi] Backend running on http://localhost:${config.port}`);
    console.log(`[SchemeSaathi] MongoDB: ${isDbConnected() ? 'Connected' : 'Demo Mode (In-Memory Verified Schemes)'}`);
    console.log(`[SchemeSaathi] Gemini AI: ${isGeminiConfigured() ? `Live (${config.geminiModel})` : 'Demo Mode (Deterministic RAG Fallback)'}\n`);
  });
}

start();
