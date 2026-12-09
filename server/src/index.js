import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import invoicesRouter from './routes/invoices.js';
import paymentsRouter from './routes/payments.js';
import dashboardRouter from './routes/dashboard.js';
import { errorHandler } from './middleware/errorHandler.js';
import { storage } from './db/storage.js';

const app = express();
const PORT = process.env.PORT || 5001;
 


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Health check
app.get('/api/health', async (req, res) => {
  await storage.ready;
  res.json({
    status: 'ok',
    appName: 'PayTrack API',
    version: '1.0.0',
    supabaseConnected: storage.usingSupabase,
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/invoices', invoicesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/dashboard', dashboardRouter);

// Global 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, async () => {
  await storage.ready;
  console.log(`🚀 PayTrack Server running on http://localhost:${PORT}`);
  console.log(`📡 Database mode: ${storage.usingSupabase ? 'Supabase PostgreSQL' : 'Local Persistent Storage'}`);
});

export default app;
