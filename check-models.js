import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
    console.error("CRITICAL: GEMINI_API_KEY missing!");
    process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function listModels() {
    try {
        console.log("Connecting to Google AI API...");
        
        // 1. Get the list (this returns an async iterable)
        const response = await ai.models.list();
        
        console.log("Successfully connected!");
        
        // 2. Correct way to extract names from the Pager object
        const modelNames = [];
        for await (const model of response) {
            modelNames.push(model.name);
        }
        
        console.log("Available Models for your Key:", modelNames);
        
    } catch (err) {
        console.error("--- CONNECTION FAILED ---");
        console.error("Error Message:", err.message);
        console.error("Tip: Check if your API key is valid or if you need to enable billing in Google Cloud.");
    }
}

listModels();