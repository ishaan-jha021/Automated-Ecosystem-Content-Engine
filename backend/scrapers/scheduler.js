import cron from 'node-cron';
import { scrapeAllSources } from './index.js';
import { curateOpportunity } from '../agents/curator.js';
import { generateImage } from '../agents/designer.js';
import Opportunity from '../models/Opportunity.js';

// The function that runs the entire ETL pipeline
export const runDailyPipeline = async () => {
    console.log(`[${new Date().toISOString()}] Starting Daily Pulse-7 Content Pipeline...`);

    try {
        // 1. Scrape data
        const rawOpportunities = await scrapeAllSources();
        if (rawOpportunities.length === 0) {
            console.log('No fresh opportunities found today.');
            return;
        }

        // 2. Select Top 3 (Basic heuristic: earliest deadline first)
        // Complex value modeling would require another LLM call or scoring system
        const inDBUrls = await Opportunity.find().distinct('link');

        // Filter out ones already in DB and sort by urgency
        const newOpportunities = rawOpportunities
            .filter(opp => !inDBUrls.includes(opp.link))
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 3); // Take top 3

        if (newOpportunities.length === 0) {
            console.log('No new (un-processed) opportunities found today.');
            return;
        }

        console.log(`Selected Top ${newOpportunities.length} opportunities for curation.`);

        // 3. Process each through LLM and Image Generator
        for (const rawOpp of newOpportunities) {
            console.log(`Curating: ${rawOpp.programName}`);

            const curatedData = await curateOpportunity(rawOpp);
            if (!curatedData) continue;

            console.log(`Generating image for: ${rawOpp.programName}`);
            const imageUrl = await generateImage(rawOpp.programName, rawOpp.deadline);

            curatedData.imageUrl = imageUrl;

            // Map back to DB schema
            const newDoc = new Opportunity({
                programName: curatedData.programName,
                deadline: curatedData.deadline,
                eligibility: curatedData.eligibility,
                link: curatedData.link,
                source: curatedData.source,
                headline: curatedData.headline,
                caption: curatedData.caption,
                hashtags: curatedData.hashtags,
                imageUrl: curatedData.imageUrl,
                status: 'Draft' // Ready for human review
            });

            await newDoc.save();
            console.log(`Saved Draft: ${curatedData.programName}`);
        }

        console.log(`[${new Date().toISOString()}] Pipeline completed successfully.`);

    } catch (error) {
        console.error('Error in daily pipeline:', error);
    }
};

// Schedule Cron Job for 08:00 AM IST.
// Note: server timezone might vary, so '0 8 * * *' runs at 8:00 AM local time.
// Depending on deployment (e.g., UTC server), this cron expression would need offset.
// Example for IST on a UTC server: '30 2 * * *' (02:30 UTC = 08:00 IST)
// Using standard local time setup for now.
export const startScheduler = () => {
    // '0 8 * * *' -> At 08:00 AM every day
    cron.schedule('0 8 * * *', () => {
        runDailyPipeline();
    }, {
        timezone: "Asia/Kolkata"
    });
    console.log('Pipeline scheduler initialized. Next run at 08:00 AM IST.');
};
