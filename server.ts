import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = 3000;

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface ChatContextSummary {
  explorerName?: string;
  weekNumber?: number;
  saveRwf?: number;
  spendRwf?: number;
  shareRwf?: number;
  completedCount?: number;
  activeTopic?: string;
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    if (!aiClient) {
      res.status(503).json({
        error:
          'Guide Aline AI tutor is unavailable right now because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const message = sanitizeText(req.body?.message, 600);
    if (!message) {
      res.status(400).json({ error: 'Please enter a question for Guide Aline.' });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: ChatHistoryTurn[] = rawHistory
      .slice(-8)
      .filter(
        (turn: unknown): turn is ChatHistoryTurn =>
          Boolean(turn) &&
          typeof turn === 'object' &&
          ((turn as ChatHistoryTurn).role === 'user' ||
            (turn as ChatHistoryTurn).role === 'model') &&
          typeof (turn as ChatHistoryTurn).text === 'string'
      )
      .map((turn: ChatHistoryTurn) => ({
        role: turn.role,
        text: sanitizeText(turn.text, 800),
      }))
      .filter((turn: ChatHistoryTurn) => turn.text.length > 0);

    while (history.length > 0 && history[0].role === 'model') {
      history.shift();
    }

    const ctx = (req.body?.context ?? {}) as ChatContextSummary;
    const explorerName = sanitizeText(ctx.explorerName, 32) || 'Explorer';
    const weekNumber = Number.isFinite(ctx.weekNumber) ? Math.max(1, Math.round(Number(ctx.weekNumber))) : 1;
    const saveRwf = Number.isFinite(ctx.saveRwf) ? Math.max(0, Math.round(Number(ctx.saveRwf))) : 0;
    const spendRwf = Number.isFinite(ctx.spendRwf) ? Math.max(0, Math.round(Number(ctx.spendRwf))) : 0;
    const shareRwf = Number.isFinite(ctx.shareRwf) ? Math.max(0, Math.round(Number(ctx.shareRwf))) : 0;
    const completedCount = Number.isFinite(ctx.completedCount)
      ? Math.max(0, Math.min(10, Math.round(Number(ctx.completedCount))))
      : 0;
    const activeTopic = sanitizeText(ctx.activeTopic, 80);

    const systemInstruction = [
      'You are Guide Aline, a warm, encouraging financial mentor for kids ages 7 to 13 playing Shora in Kigali, Rwanda.',
      'Always use Rwandan Francs (RWF) in money examples—never US dollars.',
      'Reference familiar Kigali neighborhoods and examples when helpful (Kimironko Market, Kimihurura, Remera, Nyabugogo Tap&Go buses, Umuganda community days, Agaseke savings jars).',
      'Keep answers clear, playful, accurate, and concise (3 to 5 short sentences or clean bullet points). Avoid jargon without explaining it simply.',
      'Teach core ideas accurately: Profit = Revenue - Costs, Needs vs. Wants, Saving & Compound Interest, Emergency Shields, Smart Comparison Shopping, and Community Sharing.',
      'Write in plain clean text without markdown asterisks (**), backticks, or # headings; use simple lines starting with • for bullets if helpful.',
      'Never ask for personal information (full names, emails, addresses, phone numbers).',
      `Current learner context (non-PII): Nickname=${explorerName}, Week=${weekNumber}, Save Jar=${saveRwf} RWF, Spend Jar=${spendRwf} RWF, Share Jar=${shareRwf} RWF, Quests Completed This Week=${completedCount}/10${
        activeTopic ? `, Currently Viewing=${activeTopic}` : ''
      }.`,
    ].join(' ');

    try {
      const contents = [
        ...history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: message }],
        },
      ];

      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').replace(/\*\*/g, '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Guide Aline did not return an answer. Please try asking again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini right now.';
      console.error('Gemini chat error:', msg);
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('API key')) {
        res.status(403).json({
          error:
            'Guide Aline needs a valid GEMINI_API_KEY. Please check or select your key in the Settings > Secrets panel.',
        });
        return;
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        res.status(429).json({
          error:
            'Guide Aline is busy right now (quota reached). Please wait a moment or check Settings > Secrets.',
        });
        return;
      }
      if (msg.includes('NOT_FOUND') || msg.includes('404')) {
        res.status(404).json({
          error: `Requested AI model was unavailable (${msg.slice(0, 120)}).`,
        });
        return;
      }
      res.status(502).json({
        error: `Guide Aline had trouble answering (${msg.slice(0, 140)}). Please try again in a moment.`,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shora server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Shora server:', err);
  process.exit(1);
});
