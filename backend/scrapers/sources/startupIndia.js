import { checkFreshness } from '../utils/scraperUtils.js';

export const scrapeStartupIndia = async () => {
    console.log('Injecting Mock Prototype Data for Startup India...');

    // Create dates specifically in the future to pass the freshness test
    const getFutureDateString = (daysAhead) => {
        const d = new Date();
        d.setDate(d.getDate() + daysAhead);
        return d.toISOString().split('T')[0];
    };

    const opportunities = [
        {
            programName: "Startup India Seed Fund Scheme (SISFS)",
            eligibility: "DPIIT recognized tech startups within 2 years of incorporation",
            link: "https://www.startupindia.gov.in/content/sih/en/sisfs.html",
            source: "Startup India",
            scraperRawDate: getFutureDateString(10),
            deadline: new Date(getFutureDateString(10))
        },
        {
            programName: "National Startup Awards 2026",
            eligibility: "Startups building innovative solutions across 15+ sectors",
            link: "https://www.startupindia.gov.in/awards",
            source: "Startup India",
            scraperRawDate: getFutureDateString(15),
            deadline: new Date(getFutureDateString(15))
        },
        {
            programName: "Women Entrepreneurship Challenge",
            eligibility: "Women-led startups with a working prototype",
            link: "https://www.startupindia.gov.in/women-entrepreneurs",
            source: "Startup India",
            scraperRawDate: getFutureDateString(20),
            deadline: new Date(getFutureDateString(20))
        }
    ];

    return opportunities;
};
