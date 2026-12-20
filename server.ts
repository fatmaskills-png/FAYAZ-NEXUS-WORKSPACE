import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/assistant/status', (_req, res) => {
  const configured = Boolean(getGeminiClient());
  res.json({
    configured,
    mode: configured ? 'live' : 'unconfigured',
  });
});

app.post('/api/assistant', async (req, res) => {
  const { prompt, template, entityContext, roleLabel, history } = req.body ?? {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI API key is not configured in this environment. Switch to the clearly labelled Simulated Assistant mode to preview prototype responses.',
      code: 'API_NOT_CONFIGURED',
    });
    return;
  }

  try {
    const safeHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
          .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content.slice(0, 1200)}`)
          .join('\n\n')
      : '';

    const inputPrompt = [
      safeHistory ? `Prior context:\n${safeHistory}` : '',
      template ? `Requested deliverable type: ${template}` : '',
      `User request:\n${prompt.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const systemInstruction = [
      'You are Fayaz AI Assistant, the internal executive and consulting copilot for Fayaz Nexus Workspace.',
      `Current user role: ${typeof roleLabel === 'string' ? roleLabel : 'Executive'}.`,
      `Active legal entity scope: ${typeof entityContext === 'string' ? entityContext : 'Group Consolidated (Tanzania & UAE)'}.`,
      'Keep Tanzania (FN-TZ) and UAE (FN-UAE) legal, tax, and financial records strictly distinct.',
      'Write concise, crisp, boardroom-ready prose using plain structured headings and bullet points.',
      'Never invent private customer data or claim unverified real-time system changes.',
    ].join(' ');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputPrompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    res.json({
      text,
      mode: 'live',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upstream assistant request failed.';
    res.status(502).json({
      error: message,
      code: 'UPSTREAM_ERROR',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fayaz Nexus Workspace server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
