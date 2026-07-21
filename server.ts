/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini Client
// We use a lazy initialization pattern so that the app won't crash if the key is missing on start.
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY environment variable is not configured. Please add your key in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' })); // support base64 screenshots up to 10MB

const DB_PATH = path.join(process.cwd(), 'src', 'db.json');

// DB Utility functions
function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { users: [], scans: [] };
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file, returning default:', err);
    return { users: [], scans: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database file:', err);
  }
}

// Ensure database file exists on startup
if (!fs.existsSync(DB_PATH)) {
  const defaultDb = {
    users: [
      { id: 'u1', username: 'security_test', email: 'test@trustlens.ai', role: 'user', createdAt: new Date().toISOString() }
    ],
    scans: []
  };
  writeDb(defaultDb);
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Authentication: Signup
app.post('/api/auth/signup', (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email) {
      res.status(400).json({ error: 'Username and email are required' });
      return;
    }

    const db = readDb();
    const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      res.status(400).json({ error: 'A user with this email already exists' });
      return;
    }

    const newUser = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      username,
      email: email.toLowerCase(),
      role: email.toLowerCase().includes('admin') ? 'admin' : 'user', // simple rule for project evaluation
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    res.status(201).json({ user: newUser, message: 'Account created successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Authentication: Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const db = readDb();
    const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      res.status(400).json({ error: 'No account found with this email. Please sign up first!' });
      return;
    }

    res.json({ user, message: 'Logged in successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// AI Analyze Endpoint (Core scanned logic)
app.post('/api/scan/analyze', async (req: Request, res: Response) => {
  try {
    const { contentType, content, screenshotData, userId } = req.body;
    
    if (!contentType) {
      res.status(400).json({ error: 'Content type is required' });
      return;
    }

    // Prepare prompt according to the content category
    let systemInstruction = `You are TrustLens AI, an expert cybersecurity scanner and fraud forensic analyst. 
Your goal is to meticulously evaluate the provided content to determine whether it is safe or potentially fraudulent. 
Analyze factors like phishing, fake links, urgent call-to-actions, financial fake-check scams, bank impersonations, identity theft signals, and spelling/spoofing anomalies.

You MUST yield a structured JSON response matching the requested schema. Be objective, professional, and thorough.`;

    let userPrompt = `Content Type: ${contentType}\n`;
    if (contentType === 'screenshot') {
      userPrompt += `A screenshot was uploaded. Please perform OCR on the screenshot, read all text carefully, evaluate all visual elements, logo placements, layout, and textual information. Context typed by user: "${content || 'None'}"`;
    } else {
      userPrompt += `Content to Scan:\n"""\n${content}\n"""`;
    }

    const ai = getGeminiClient();

    let geminiResponse;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        trustScore: { type: Type.INTEGER, description: 'A trust score from 0 to 100, where 0 is dangerous and 100 is fully verified/safe.' },
        riskLevel: { type: Type.STRING, description: 'Must be one of: Safe, Low Risk, Medium Risk, High Risk, Dangerous.' },
        verdict: { type: Type.STRING, description: 'A 1-sentence bottom-line summary verdict.' },
        confidence: { type: Type.INTEGER, description: 'Confidence score of the assessment from 0 to 100.' },
        redFlags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'A list of distinct scam or insecurity red flags found. Keep empty if Safe.'
        },
        positiveIndicators: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'A list of reasons to trust this content (e.g. secure domain, official protocol, verified sender). Keep empty if Dangerous.'
        },
        explanation: { type: Type.STRING, description: 'A brief 2-3 sentence technical explanation of why this verdict was chosen.' },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '3 or 4 custom, actionable security recommendations for the user on how to handle this.'
        },
        safetyTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '2 or 3 educational safety tips about this specific category of threats.'
        }
      },
      required: ['trustScore', 'riskLevel', 'verdict', 'confidence', 'redFlags', 'positiveIndicators', 'explanation', 'recommendations', 'safetyTips']
    };

    if (contentType === 'screenshot' && screenshotData) {
      // Check for base64 parts
      const matches = screenshotData.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        res.status(400).json({ error: 'Invalid screenshot data format' });
        return;
      }

      const mimeType = matches[1];
      const base64Data = matches[2];

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data
        }
      };

      const textPart = {
        text: userPrompt
      };

      const modelsToTry = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
      let lastError: any = null;

      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting multimodal analysis with model: ${modelName}`);
          geminiResponse = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [imagePart, textPart] },
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema
            }
          });
          break; // success!
        } catch (err: any) {
          console.warn(`Model ${modelName} failed. Error: ${err.message || err}`);
          lastError = err;
        }
      }

      if (!geminiResponse) {
        throw lastError || new Error('All Gemini models failed to analyze the screenshot.');
      }
    } else {
      const modelsToTry = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
      let lastError: any = null;

      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting text analysis with model: ${modelName}`);
          geminiResponse = await ai.models.generateContent({
            model: modelName,
            contents: userPrompt,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema
            }
          });
          break; // success!
        } catch (err: any) {
          console.warn(`Model ${modelName} failed. Error: ${err.message || err}`);
          lastError = err;
        }
      }

      if (!geminiResponse) {
        throw lastError || new Error('All Gemini models failed to analyze the text.');
      }
    }

    const resultText = geminiResponse.text;
    if (!resultText) {
      throw new Error('No assessment received from Gemini.');
    }

    const parsedResult = JSON.parse(resultText);

    // Create Scan Object
    const scanId = 'scan_' + Math.random().toString(36).substr(2, 9);
    const newScan = {
      id: scanId,
      userId: userId || null,
      contentType,
      inputContent: contentType === 'screenshot' ? '[Screenshot Uploaded]' : content,
      inputFileName: contentType === 'screenshot' ? 'uploaded_screenshot.png' : null,
      scannedAt: new Date().toISOString(),
      result: parsedResult
    };

    // Save to Local Database
    const db = readDb();
    db.scans.push(newScan);
    writeDb(db);

    res.status(201).json(newScan);
  } catch (err: any) {
    console.error('Scan Error:', err);
    res.status(500).json({ error: err.message || 'Error occurred during AI scan analysis.' });
  }
});

// Retrieve Scans
app.get('/api/scans', (req: Request, res: Response) => {
  try {
    const { userId } = req.query;
    const db = readDb();
    
    // If user is admin (or u2), return all scans, otherwise filter by user ID (allow anonymous scans for guest users too)
    let scans = db.scans;
    if (userId) {
      const user = db.users.find((u: any) => u.id === userId);
      if (user && user.role !== 'admin') {
        scans = db.scans.filter((s: any) => s.userId === userId || s.userId === null);
      }
    } else {
      // Guest view: only return recent public guest scans or none
      scans = db.scans.filter((s: any) => s.userId === null);
    }

    // Sort by scannedAt descending
    scans.sort((a: any, b: any) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());

    res.json(scans);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Admin endpoint to retrieve users lists
app.get('/api/admin/users', (req: Request, res: Response) => {
  try {
    const db = readDb();
    res.json(db.users);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Delete Scan
app.delete('/api/scans/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = readDb();
    const index = db.scans.findIndex((s: any) => s.id === id);
    if (index !== -1) {
      db.scans.splice(index, 1);
      writeDb(db);
      res.json({ message: 'Scan deleted successfully' });
    } else {
      res.status(404).json({ error: 'Scan not found' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Retrieve General Stats for Dashboard
app.get('/api/stats', (req: Request, res: Response) => {
  try {
    const { userId } = req.query;
    const db = readDb();

    let scans = db.scans;
    if (userId) {
      const user = db.users.find((u: any) => u.id === userId);
      if (user && user.role !== 'admin') {
        scans = db.scans.filter((s: any) => s.userId === userId || s.userId === null);
      }
    }

    const totalScans = scans.length;
    
    let sumTrustScore = 0;
    const riskCounts = {
      Safe: 0,
      'Low Risk': 0,
      'Medium Risk': 0,
      'High Risk': 0,
      Dangerous: 0
    };

    const typeCounts: Record<string, number> = {
      email: 0,
      sms: 0,
      url: 0,
      job: 0,
      qr: 0,
      social: 0,
      screenshot: 0
    };

    scans.forEach((scan: any) => {
      sumTrustScore += scan.result.trustScore;
      
      const rl = scan.result.riskLevel;
      if (rl in riskCounts) {
        riskCounts[rl as keyof typeof riskCounts]++;
      } else {
        // Fallback or fuzzy matching
        if (rl.toLowerCase().includes('safe')) riskCounts.Safe++;
        else if (rl.toLowerCase().includes('low')) riskCounts['Low Risk']++;
        else if (rl.toLowerCase().includes('medium')) riskCounts['Medium Risk']++;
        else if (rl.toLowerCase().includes('high')) riskCounts['High Risk']++;
        else riskCounts.Dangerous++;
      }

      if (scan.contentType in typeCounts) {
        typeCounts[scan.contentType]++;
      }
    });

    const averageTrustScore = totalScans > 0 ? Math.round(sumTrustScore / totalScans) : 0;
    const totalUsers = db.users.length;

    res.json({
      totalScans,
      averageTrustScore,
      riskCounts,
      typeCounts,
      totalUsers
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// ----------------------------------------------------
// VITE DEV SERVER / PRODUCTION SERVING
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrustLens AI Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
