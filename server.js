import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import cors from 'cors';
import fs from 'fs';
import pdfParse from 'pdf-parse-fixed';

const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["POST", "GET"],
    credentials: true
}));
const upload = multer({ dest: 'uploads/' });

// Initialize with the new SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/analyze', upload.single('resume'), async (req, res) => {
    let filePath = req.file?.path;
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        
        // Use the model exactly as it appeared in your list
        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `Analyze the following resume and return ONLY a valid JSON object (no markdown): 
            { "score": 0, "strengths": ["string"], "improvements": ["string"] }. 
            Resume text: ${pdfData.text}`,
        });

        // Parse the response
        const cleanJson = response.text.replace(/```json|```/g, "").trim();
        const analysis = JSON.parse(cleanJson);

        res.json(analysis);

    } catch (error) {
        console.error("Analysis Error:", error);
        res.status(500).json({ error: 'Analysis failed: ' + error.message });
    } finally {
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
});

app.listen(5000, () => console.log('Server running on port 5000'));