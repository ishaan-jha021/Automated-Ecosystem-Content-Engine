import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { runDailyPipeline } from './scrapers/scheduler.js';

// Setup basic environment
dotenv.config();

// Connect to the database first
await connectDB();

console.log('--- MANUAL PIPELINE TRIGGER ---');
try {
    await runDailyPipeline();
    console.log('--- PIPELINE EXECUTION COMPLETE ---');
    process.exit(0);
} catch (error) {
    console.error('Pipeline failed:', error);
    process.exit(1);
}
