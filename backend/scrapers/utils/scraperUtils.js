import axios from 'axios';
import * as cheerio from 'cheerio';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

// Helper to check if a deadline is valid (not passed, not > 30 days away)
export const checkFreshness = (deadlineDate) => {
    if (!deadlineDate) return false;

    const now = new Date();
    const deadline = new Date(deadlineDate);

    // Invalid date parsing
    if (isNaN(deadline.getTime())) return false;

    const diffTime = deadline - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Must be in the future, and within 30 days
    return diffDays >= 0 && diffDays <= 30;
};

// Generic static scraper using Cheerio
export const fetchStaticContent = async (url) => {
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            },
            timeout: 10000
        });
        return cheerio.load(data);
    } catch (error) {
        console.error(`Error fetching static content from ${url}:`, error.message);
        return null;
    }
};

// Generic dynamic scraper using Puppeteer or ScrapingBee if key is provided
export const fetchDynamicContent = async (url) => {
    // If we have a ScrapingBee key, use their API to bypass advanced bot protection
    if (process.env.SCRAPINGBEE_API_KEY) {
        try {
            console.log(`Routing via ScrapingBee: ${url}`);
            const response = await axios.get('https://app.scrapingbee.com/api/v1', {
                params: {
                    api_key: process.env.SCRAPINGBEE_API_KEY,
                    url: url,
                    render_js: 'true',
                    wait: '3000' // Wait 3s for rendering
                }
            });
            return cheerio.load(response.data);
        } catch (error) {
            console.error(`ScrapingBee Error for ${url}:`, error.message);
            return null;
        }
    }

    // Fallback to local Puppeteer Extra Stealth if no API key provided
    let browser;
    try {
        console.log(`Routing via Local Stealth: ${url}`);
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled']
        });
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });

        await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
        await new Promise(r => setTimeout(r, 4000));

        const content = await page.content();
        await browser.close();
        return cheerio.load(content);
    } catch (error) {
        if (browser) await browser.close();
        console.error(`Error fetching dynamic content from ${url}:`, error.message);
        return null;
    }
};
