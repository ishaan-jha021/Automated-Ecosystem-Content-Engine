import { scrapeStartupIndia } from './sources/startupIndia.js';
import { scrapeMeity } from './sources/meity.js';

// Consolidates all scraping functions
export const scrapeAllSources = async () => {
    console.log('Starting full scraping cycle...');
    const results = [];

    try {
        // Run scrapers concurrently
        const [startupIndiaRes, meityRes] = await Promise.all([
            scrapeStartupIndia().catch(e => { console.error('Startup India Scraper failed', e); return []; }),
            scrapeMeity().catch(e => { console.error('MeitY Scraper failed', e); return []; }),
            // Add others here
        ]);

        results.push(...startupIndiaRes, ...meityRes);

        console.log(`Scraping complete. Found ${results.length} fresh opportunities.`);
        return results;

    } catch (error) {
        console.error('Error during scraping cycle:', error);
        return [];
    }
};
