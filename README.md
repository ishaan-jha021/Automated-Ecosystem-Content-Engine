# Automated Ecosystem Content Engine (Pulse-7)

Pulse-7 is an autonomous content discovery and generation pipeline for the Indian startup ecosystem. It scrapes top government and private sources, curates them using AI (Gemini), and generates stunning visual templates (Nano Banana) for immediate social publishing.

## Features
- **Autonomous Scraper**: Fetches opportunities from Startup India, MeitY Startup Hub, and more.
- **AI Curator**: Gemini 1.5 Flash generates headlines, bullet points, and hashtags.
- **Designer Agent**: Nano Banana renders custom visual assets for each program.
- **Curation Studio**: A premium, minimalist dashboard to review, edit, and publish content.
- **Manual Control**: Trigger new fetches or re-generate AI content on-demand.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js, Express, MongoDB, Mongoose.
- **AI**: Google Gemini API, Nano Banana API.

## Setup

1. **Clone the repository**
2. **Backend Setup**:
   - `cd backend`
   - `npm install`
   - Create a `.env` file with `GEMINI_API_KEY`, `MONGO_URI`, and `NANO_BANANA_API_KEY`.
   - `npm run dev`
3. **Frontend Setup**:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## License
MIT
