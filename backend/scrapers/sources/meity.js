import { checkFreshness } from '../utils/scraperUtils.js';

export const scrapeMeity = async () => {
    console.log('Injecting Mock Prototype Data for MeitY Startup Hub...');

    const getFutureDateString = (daysAhead) => {
        const d = new Date();
        d.setDate(d.getDate() + daysAhead);
        return d.toISOString().split('T')[0];
    };

    const opportunities = [
        {
            programName: "MeitY SAMRIDH Scheme Cohort 4",
            eligibility: "Deeptech and software startups seeking scale-up funding",
            link: "https://meitystartuphub.in/samridh",
            source: "MeitY Startup Hub",
            scraperRawDate: getFutureDateString(5),
            deadline: new Date(getFutureDateString(5))
        },
        {
            programName: "TIDE 2.0 Incubation Program",
            eligibility: "ICT and electronics hardware startups",
            link: "https://meitystartuphub.in/tide2",
            source: "MeitY Startup Hub",
            scraperRawDate: getFutureDateString(12),
            deadline: new Date(getFutureDateString(12))
        },
        {
            programName: "GenAI Center of Excellence Grant",
            eligibility: "AI/ML startups building foundational models or localized applications",
            link: "https://meitystartuphub.in/coe-genai",
            source: "MeitY Startup Hub",
            scraperRawDate: getFutureDateString(25),
            deadline: new Date(getFutureDateString(25))
        }
    ];

    return opportunities;
};
