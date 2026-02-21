import express from 'express';
import Opportunity from '../models/Opportunity.js';
import { curateOpportunity } from '../agents/curator.js';
import { generateImage } from '../agents/designer.js';
import { runDailyPipeline } from '../scrapers/scheduler.js';

const router = express.Router();

// @desc    Get top 3 daily opportunities (drafts)
// @route   GET /api/opportunities/daily
// @access  Public (for now)
router.get('/daily', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const opportunities = await Opportunity.find({
            status: 'Draft',
            // We might want to filter by created at if we only want today's
            createdAt: { $gte: today }
        })
            .sort({ deadline: 1 }) // Urgency
            .limit(3);

        res.json(opportunities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching daily opportunities' });
    }
});

// @desc    Get all published opportunities
// @route   GET /api/opportunities/published
// @access  Public
router.get('/published', async (req, res) => {
    try {
        const opportunities = await Opportunity.find({ status: 'Published' })
            .sort({ updatedAt: -1 });
        res.json(opportunities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching published opportunities' });
    }
});

// @desc    Update an opportunity
// @route   PUT /api/opportunities/:id
// @access  Public
router.put('/:id', async (req, res) => {
    try {
        const { headline, caption, hashtags } = req.body;

        const opportunity = await Opportunity.findById(req.params.id);

        if (opportunity) {
            opportunity.headline = headline || opportunity.headline;
            opportunity.caption = caption || opportunity.caption;
            opportunity.hashtags = hashtags || opportunity.hashtags;

            const updatedOpportunity = await opportunity.save();
            res.json(updatedOpportunity);
        } else {
            res.status(404).json({ message: 'Opportunity not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating opportunity' });
    }
});

// @desc    Publish an opportunity
// @route   POST /api/opportunities/:id/publish
// @access  Public
router.post('/:id/publish', async (req, res) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id);

        if (opportunity) {
            opportunity.status = 'Published';
            // Here we would actually trigger the Buffer/Postiz API
            console.log(`Publishing to social media: ${opportunity.programName}`);

            const publishedOpportunity = await opportunity.save();
            res.json(publishedOpportunity);
        } else {
            res.status(404).json({ message: 'Opportunity not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error publishing opportunity' });
    }
});

// @desc    Manually generate AI content for an opportunity
// @route   POST /api/opportunities/:id/generate
// @access  Public
router.post('/:id/generate', async (req, res) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id);

        if (opportunity) {
            console.log(`Manually triggering AI for: ${opportunity.programName}`);

            // Re-run the curator agent
            const curatedData = await curateOpportunity({
                programName: opportunity.programName,
                eligibility: opportunity.eligibility,
                link: opportunity.link,
                source: opportunity.source,
                deadline: opportunity.deadline
            });

            if (curatedData) {
                opportunity.headline = curatedData.headline;
                opportunity.caption = curatedData.caption;
                opportunity.hashtags = curatedData.hashtags;
            }

            // Re-run the designer agent
            console.log(`Re-generating image for: ${opportunity.programName}`);
            const imageUrl = await generateImage(opportunity.programName, opportunity.deadline);
            if (imageUrl) {
                opportunity.imageUrl = imageUrl;
            }

            const updatedOpportunity = await opportunity.save();
            res.json(updatedOpportunity);
        } else {
            res.status(404).json({ message: 'Opportunity not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error generating AI content' });
    }
});

// @desc    Manually trigger the full pipeline to run (fetch new)
// @route   POST /api/opportunities/trigger
// @access  Public
router.post('/trigger', async (req, res) => {
    try {
        console.log('Manual trigger of the pipeline started.');
        await runDailyPipeline();
        res.json({ message: 'Pipeline executed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error manually triggering pipeline' });
    }
});

export default router;
