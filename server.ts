import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Standard initialization as per gemini-api skill guidance and server framework rules
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use Express builtin JSON parser
  app.use(express.json());

  // 1. AI Advisor: Public endpoint for Indian tax optimization & billing questions on Landing Page
  app.post('/api/ai/advise', async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'Query is required.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: query,
        config: {
          systemInstruction: 'You are BillFlow AI, a premium, professional Indian GST tax advisor and SME billing consultant. Answer queries regarding GST rates, HSN codes, invoice formatting rules (CGST Act Rule 46), credit limits, and payment collections. Keep responses polite, structured, compact, formatted in elegant markdown, and highly useful.',
        }
      });

      return res.json({ response: response.text });
    } catch (err: any) {
      console.error('Error in /api/ai/advise:', err);
      return res.status(500).json({ error: err.message || 'Error communicating with Gemini' });
    }
  });

  // 2. AI Outreach Overdue Reminder Improver (for FollowUps in sandbox checkout)
  app.post('/api/ai/improve-reminder', async (req, res) => {
    try {
      const { reminderText, tone } = req.body;
      if (!reminderText) {
        return res.status(400).json({ error: 'Reminder text template represents a requirement.' });
      }

      const textTone = tone || 'Professional';

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Reference draft text:\n\n${reminderText}\n\nRequested tone transformation: ${textTone}`,
        config: {
          systemInstruction: 'You are an expert SME accounts receivable communications copywriter. Rewrite the given late payment reminder to fit the specified tone (Gentle, Professional, Direct, or Urgent). Ensure that key details—unpaid balance in ₹, Ref Invoice number, client name, due date, and Supplier bank wire coordinates—are strictly retained without any single digit alteration. Return ONLY the rewritten text body for SMS/WhatsApp/Email dispatch, with no introduction, explanation, or conversational commentary.',
        }
      });

      return res.json({ response: response.text });
    } catch (err: any) {
      console.error('Error in /api/ai/improve-reminder:', err);
      return res.status(500).json({ error: err.message || 'Failed to rewrite outreach messaging using AI' });
    }
  });

  // 3. AI Smart Item Generator: Recommends price, standard HSN/SAC, compliance GST rate, and short descriptions
  app.post('/api/ai/generate-item', async (req, res) => {
    try {
      const { itemName, category } = req.body;
      if (!itemName) {
        return res.status(400).json({ error: 'Item name is required for generation.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Item Candidate: "${itemName}"\nCategory keyword: "${category || 'General Service'}"`,
        config: {
          systemInstruction: 'Generate standard commercial parameters for standard Indian billing items under CGST/SGST guidelines.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { 
                type: Type.STRING, 
                description: 'A brief, highly polished, premium description of max 12 words suitable for commercial invoices.' 
              },
              hsnCode: { 
                type: Type.STRING, 
                description: 'Standard 4 or 6-digit HSN (Harmonized System of Nomenclature) or SAC (Service Accounting Code) code.' 
              },
              gstRate: { 
                type: Type.NUMBER, 
                description: 'Legitimate category tax percentage. Must be exactly 0, 5, 12, 18, or 28 based on Indian slabs.' 
              },
              suggestedPrice: { 
                type: Type.NUMBER, 
                description: 'Typical reasonable standard unit cost estimate in Indian Rupees (INR) for local SME traders.' 
              }
            },
            required: ['description', 'hsnCode', 'gstRate', 'suggestedPrice']
          }
        }
      });

      let parsed = { description: `Premium ${itemName} services`, hsnCode: '9983', gstRate: 18, suggestedPrice: 1200 };
      if (response.text) {
        try {
          parsed = JSON.parse(response.text.trim());
        } catch {
          console.error('JSON parsing failed from AI. Raw response was:', response.text);
        }
      }

      return res.json(parsed);
    } catch (err: any) {
      console.error('Error in /api/ai/generate-item:', err);
      return res.status(550).json({ error: err.message || 'AI generator failure' });
    }
  });

  // Integration of Vite Dev Server or Production Build serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted for developers.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server operating on host 0.0.0.0 and port ${PORT}`);
  });
}

startServer();
