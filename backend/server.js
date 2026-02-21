import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import opportunitiesRoutes from './routes/opportunities.js';
import { startScheduler } from './scrapers/scheduler.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/opportunities', opportunitiesRoutes);

// Base route for health check
app.get('/', (req, res) => {
  res.send('Pulse-7 Content Engine API is running...');
});

// Start the CRON job scheduler
startScheduler();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
