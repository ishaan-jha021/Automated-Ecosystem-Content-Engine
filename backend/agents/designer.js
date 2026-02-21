import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

export const generateImage = async (programName, deadlineDate) => {
    try {
        const formattedDate = deadlineDate ? new Date(deadlineDate).toLocaleDateString() : 'TBA';
        const prompt = `A professional 1080x1080 social media post for ${programName}. Dark mode aesthetic (#0F172A). Typography-focused. Large bold text: '${programName}'. Sub-header: 'Deadline: ${formattedDate}'. Minimalist glassmorphism elements. High-fidelity rendering of English text. Use accent color #8B5CF6 (Violet). Clean, modern, builders-first vibe.`;

        // Bypass mock Nano Banana URL for prototype to prevent 404 error logs
        console.log(`Mocking Nano Banana Generation for: ${programName}`);
        return 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1080&h=1080';
    } catch (error) {
        console.error(`Error generating image for ${programName} with Nano Banana:`, error.message);
        // Return a placeholder or null if generation fails so the pipeline doesn't break
        return 'https://via.placeholder.com/1080x1080.png?text=Pulse-7+Image+Generation+Failed';
    }
};
