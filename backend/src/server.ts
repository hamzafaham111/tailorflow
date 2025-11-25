import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import customerRoutes from './routes/customers';
import measurementRoutes from './routes/measurements';
import orderRoutes from './routes/orders';
import notificationRoutes from './routes/notifications';
import settingsRoutes from './routes/settings';
import publicRoutes from './routes/public';
import { startReminderJob } from './jobs/reminderJob';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/public', publicRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: err.message || 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════╗
║      TailorFlow Backend API          ║
╚══════════════════════════════════════╝

🚀 Server running on port ${PORT}
📡 API endpoint: http://localhost:${PORT}/api
🏥 Health check: http://localhost:${PORT}/health

Environment: ${process.env.NODE_ENV || 'development'}
  `);

    // Start scheduled jobs
    startReminderJob();
});

export default app;
