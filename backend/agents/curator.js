import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// System Instruction simulating the VC associate persona
const SYSTEM_INSTRUCTION = `
You are an expert Venture Capitalist associate curating startup opportunities (grants, incubators, competitions) for Indian startup founders.
Your objective is to take raw technical details of an opportunity and transform them into a highly engaging, concise, structured format.
You must output a STRICT JSON containing EXACTLY:
{
  "headline": "A punchy 5-word title",
  "caption": "Three bullet points formatted nicely: What is it? Who is it for? Why apply?",
  "hashtags": "String containing relevant hashtags like #StartupIndia #Founders #Entrepreneurship"
}
Do not include markdown blocks or any other text before/after the JSON. Just raw JSON.
`;

export const curateOpportunity = async (rawOpportunity) => {
    try {
        const prompt = `
    ${SYSTEM_INSTRUCTION}
    
    RAW DATA:
    Program Name: ${rawOpportunity.programName}
    Eligibility: ${rawOpportunity.eligibility}
    Link: ${rawOpportunity.link}
    Source: ${rawOpportunity.source}
    `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Clean up potential markdown formatting block
        const cleanedJsonString = responseText.replace(/```json/i, '').replace(/```/i, '').trim();

        const curatedData = JSON.parse(cleanedJsonString);

        return {
            ...rawOpportunity,
            headline: curatedData.headline,
            caption: curatedData.caption,
            hashtags: curatedData.hashtags
        };
    } catch (error) {
        console.error(`Error curating opportunity ${rawOpportunity.programName}:`, error);
        return null;
    }
};
