import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in server environment Secrets.');
  }
  return key;
}

function getStandardAi() {
  return new GoogleGenAI({
    apiKey: getApiKey(),
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function getImageBetaAi() {
  return new GoogleGenAI({
    apiKey: getApiKey(),
    apiVersion: 'v1beta',
    httpOptions: {
      timeout: 300_000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function getMediaBetaAi() {
  return new GoogleGenAI({
    apiKey: getApiKey(),
    apiVersion: 'v1beta',
    httpOptions: {
      timeout: 300_000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function extractApiError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; statusCode?: number; message?: string; error?: { message?: string; code?: number } };
  const status = e?.status || e?.statusCode || e?.error?.code || 500;
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  const rawMessage = e?.error?.message || e?.message || 'Upstream Gemini API error';
  return {
    status: safeStatus,
    message: rawMessage.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_KEY]'),
  };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
  },
});

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-powerpoint',
  'text/csv',
  'text/plain',
]);

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_AUDIO_MIMES = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/webm', 'audio/ogg']);

function inferDocMime(filename: string, providedMime: string): string {
  if (ALLOWED_DOC_MIMES.has(providedMime)) return providedMime;
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (ext === '.doc') return 'application/msword';
  if (ext === '.xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (ext === '.xls') return 'application/vnd.ms-excel';
  if (ext === '.pptx') return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  if (ext === '.ppt') return 'application/vnd.ms-powerpoint';
  if (ext === '.csv') return 'text/csv';
  if (ext === '.txt') return 'text/plain';
  return providedMime;
}

function getInteractionContents(interaction: unknown): Array<Record<string, unknown>> {
  const rec = interaction as Record<string, unknown>;
  const collected: Array<Record<string, unknown>> = [];
  if (Array.isArray(rec?.steps)) {
    for (const step of rec.steps as Array<Record<string, unknown>>) {
      if (Array.isArray(step?.content)) {
        collected.push(...(step.content as Array<Record<string, unknown>>));
      }
    }
  }
  if (Array.isArray(rec?.outputs)) {
    collected.push(...(rec.outputs as Array<Record<string, unknown>>));
  }
  return collected;
}

function extractTextAndCitations(outputs: unknown): {
  text: string;
  sources: Array<{ title?: string; url: string }>;
} {
  const list = Array.isArray(outputs) ? outputs : [];
  const textParts: string[] = [];
  const sources: Array<{ title?: string; url: string }> = [];
  const seenUrls = new Set<string>();

  for (const item of list as Array<Record<string, unknown>>) {
    if (item?.type === 'text' && typeof item.text === 'string') {
      textParts.push(item.text);
      if (Array.isArray(item.annotations)) {
        for (const ann of item.annotations as Array<Record<string, unknown>>) {
          if (ann?.type === 'url_citation' && typeof ann.url === 'string' && !seenUrls.has(ann.url)) {
            seenUrls.add(ann.url);
            sources.push({
              url: ann.url,
              title: typeof ann.title === 'string' ? ann.title : undefined,
            });
          }
        }
      }
    }
  }

  return {
    text: textParts.join('\n').trim(),
    sources,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // 1. Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, keyConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') });
  });

  // 2. Analyze Docs & Files (gemini-helium)
  app.post('/api/docs/analyze', upload.single('file'), async (req: Request, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please attach a PDF, DOCX, XLSX, PPTX, CSV, or TXT file.' });
        return;
      }

      const mimeType = inferDocMime(file.originalname, file.mimetype);
      if (!ALLOWED_DOC_MIMES.has(mimeType)) {
        res.status(400).json({ error: `Unsupported file type: ${mimeType}. Allowed: PDF, DOCX, XLSX, PPTX, CSV, TXT.` });
        return;
      }

      const mode = typeof req.body.mode === 'string' ? req.body.mode : 'summary';
      const question = typeof req.body.question === 'string' ? req.body.question.trim() : '';

      const modePrompt =
        mode === 'extract'
          ? 'Extract all structured mission metrics, entities, tables, dates, and action items in concise Markdown tables and bullet lists.'
          : mode === 'qa' && question
            ? `Answer the following question strictly using the attached document, citing exact sections or numbers where present:\n\n${question}`
            : 'Provide an executive tactical summary of this document: key findings, quantitative metrics, risks, and recommendations.';

      const ai = getStandardAi();

      // Use document inline block for <=12MB, or Files API upload for larger docs
      let docPart: Record<string, unknown>;
      if (file.size <= 12 * 1024 * 1024) {
        docPart = {
          type: 'document',
          data: file.buffer.toString('base64'),
          mime_type: mimeType,
        };
      } else {
        const uploaded = await ai.files.upload({
          file: new Blob([new Uint8Array(file.buffer)], { type: mimeType }),
          config: { mimeType, displayName: file.originalname },
        });
        docPart = {
          type: 'document',
          uri: uploaded.uri,
          mime_type: mimeType,
        };
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          docPart as never,
          { type: 'text', text: modePrompt },
        ],
        store: false,
      });

      const { text } = extractTextAndCitations(getInteractionContents(interaction));
      res.json({
        filename: file.originalname,
        mimeType,
        bytes: file.size,
        analysis: text || 'No response text returned.',
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Google Search Grounding (gemini-helium)
  app.post('/api/search/grounding', async (req: Request, res: Response) => {
    try {
      const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!query || query.length > 2000) {
        res.status(400).json({ error: 'Provide a non-empty search query (max 2000 chars).' });
        return;
      }

      const ai = getStandardAi();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: query,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const { text, sources } = extractTextAndCitations(getInteractionContents(interaction));
      res.json({
        text: text || 'No answer returned.',
        sources,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Smart Search & Match (gemini-embedding-2)
  app.post('/api/embeddings/match', upload.single('media'), async (req: Request, res: Response) => {
    try {
      const queryText = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      const rawItems = typeof req.body?.items === 'string' ? JSON.parse(req.body.items) : req.body?.items;
      const items: Array<{ id: string; title: string; content: string; tag?: string }> = Array.isArray(rawItems) ? rawItems : [];

      if (items.length === 0 || items.length > 40) {
        res.status(400).json({ error: 'Provide between 1 and 40 corpus items to rank.' });
        return;
      }

      const mediaFile = req.file;
      if (!queryText && !mediaFile) {
        res.status(400).json({ error: 'Provide a text query, image, or audio clip to match.' });
        return;
      }

      const queryParts: Array<Record<string, unknown>> = [];
      if (queryText) {
        queryParts.push({ text: queryText });
      }
      if (mediaFile) {
        const mime = mediaFile.mimetype;
        if (!ALLOWED_IMAGE_MIMES.has(mime) && !ALLOWED_AUDIO_MIMES.has(mime)) {
          res.status(400).json({ error: `Unsupported media type for embedding: ${mime}. Use PNG/JPEG/WEBP or MP3/WAV/WEBM.` });
          return;
        }
        queryParts.push({
          inlineData: {
            mimeType: mime,
            data: mediaFile.buffer.toString('base64'),
          },
        });
      }

      const ai = getStandardAi();

      // Embed query and corpus items cleanly
      const queryRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: queryParts.length === 1 ? queryParts[0] : [{ parts: queryParts }],
      });

      const queryVec = queryRes.embeddings?.[0]?.values;
      if (!queryVec || queryVec.length === 0) {
        res.status(502).json({ error: 'Embedding model returned empty query vector.' });
        return;
      }

      const corpusRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: items.map((it) => `${it.title}\n${it.tag ? `[${it.tag}] ` : ''}${it.content}`),
      });

      const corpusEmbeddings = corpusRes.embeddings || [];
      const ranked = items
        .map((item, idx) => {
          const vec = corpusEmbeddings[idx]?.values || [];
          const score = cosineSimilarity(queryVec, vec);
          return {
            ...item,
            score: Number(score.toFixed(4)),
          };
        })
        .sort((a, b) => b.score - a.score);

      res.json({
        dimensions: queryVec.length,
        results: ranked,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. Editable SVG Layers & Cutout Images (gemini-nano-banana-3 via v1beta)
  app.post('/api/layers/svg', upload.single('reference'), async (req: Request, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const mode = req.body?.mode === 'cutout' ? 'cutout' : 'svg_layering';
      if (!prompt || prompt.length > 2000) {
        res.status(400).json({ error: 'Provide a descriptive prompt (max 2000 chars).' });
        return;
      }

      const imageBetaAi = getImageBetaAi();
      const inputParts: Array<Record<string, unknown>> = [];
      if (req.file) {
        if (!ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
          res.status(400).json({ error: `Unsupported reference image MIME: ${req.file.mimetype}` });
          return;
        }
        inputParts.push({
          type: 'image',
          data: req.file.buffer.toString('base64'),
          mime_type: req.file.mimetype,
        });
      }
      inputParts.push({ type: 'text', text: prompt });

      if (mode === 'cutout') {
        const interaction = await imageBetaAi.interactions.create({
          model: 'gemini-nano-banana-3',
          input: inputParts as never,
          response_format: {
            type: 'image',
            background: 'transparent',
            mime_type: 'image/png',
          } as never,
          store: false,
        });

        const outputs = getInteractionContents(interaction);
        const imgOut = outputs.find((o) => o.type === 'image' && typeof o.data === 'string');
        if (!imgOut) {
          res.status(502).json({ error: 'Image model returned no cutout image output.' });
          return;
        }
        res.json({
          mode: 'cutout',
          pngBase64: imgOut.data,
          mimeType: imgOut.mime_type || 'image/png',
        });
        return;
      }

      const interaction = await imageBetaAi.interactions.create({
        model: 'gemini-nano-banana-3',
        input: inputParts as never,
        generation_config: {
          image_config: {
            task: 'svg_layering',
          },
          thinking_level: 'medium',
        } as never,
        store: false,
      });

      const outputs = getInteractionContents(interaction);
      const svgOut = outputs.find((o) => o.type === 'image' && o.mime_type === 'image/svg+xml' && typeof o.data === 'string');
      const pngOut = outputs.find((o) => o.type === 'image' && o.mime_type !== 'image/svg+xml' && typeof o.data === 'string');

      if (!svgOut && !pngOut) {
        res.status(502).json({ error: 'No SVG or raster output returned from gemini-nano-banana-3.' });
        return;
      }

      const svg = svgOut ? Buffer.from(svgOut.data as string, 'base64').toString('utf8') : null;
      res.json({
        mode: 'svg_layering',
        svg,
        pngBase64: pngOut ? (pngOut.data as string) : null,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 6. Playable Worlds Ephemeral Session (models/genie-4 via v1beta)
  app.post('/api/genie/session', async (_req: Request, res: Response) => {
    try {
      const serverAi = new GoogleGenAI({
        apiKey: getApiKey(),
        apiVersion: 'v1beta',
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const interaction = await serverAi.interactions.create({
        model: 'models/genie-4',
      } as never);

      const { auth_token } = await serverAi.interactions.authTokens.create(interaction.id, {});
      res.json({
        interactionId: interaction.id,
        authToken: auth_token,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 7. Deep Research Start & Poll (deep-research-preview-04-2026)
  app.post('/api/research/start', async (req: Request, res: Response) => {
    try {
      const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
      if (!topic || topic.length > 3000) {
        res.status(400).json({ error: 'Provide a research topic (max 3000 chars).' });
        return;
      }

      const ai = getStandardAi();
      const interaction = await ai.interactions.create({
        input: topic,
        agent: 'deep-research-preview-04-2026',
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
        },
      } as never);

      res.json({
        id: interaction.id,
        status: interaction.status,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/research/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id || !/^[A-Za-z0-9_.-]+$/.test(id)) {
        res.status(400).json({ error: 'Invalid research interaction ID.' });
        return;
      }

      const ai = getStandardAi();
      const interaction = (await ai.interactions.get(id)) as unknown as Record<string, unknown>;
      const rawSteps = Array.isArray(interaction.steps) ? (interaction.steps as Array<Record<string, unknown>>) : [];

      const thoughts: string[] = [];
      const reportChunks: string[] = [];
      const sources: Array<{ title?: string; url: string }> = [];
      const seenUrls = new Set<string>();

      for (const step of rawSteps) {
        if (step.type === 'thought' && Array.isArray(step.content)) {
          for (const c of step.content as Array<Record<string, unknown>>) {
            if (typeof c.thought === 'string' && c.thought.trim()) {
              thoughts.push(c.thought.trim());
            } else if (typeof c.text === 'string' && c.text.trim()) {
              thoughts.push(c.text.trim());
            }
          }
        }
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          const parsed = extractTextAndCitations(step.content);
          if (parsed.text) reportChunks.push(parsed.text);
          for (const s of parsed.sources) {
            if (!seenUrls.has(s.url)) {
              seenUrls.add(s.url);
              sources.push(s);
            }
          }
        }
      }

      // Also check top-level outputs if returned directly
      const topParsed = extractTextAndCitations(interaction.outputs);
      if (topParsed.text && reportChunks.length === 0) {
        reportChunks.push(topParsed.text);
      }
      for (const s of topParsed.sources) {
        if (!seenUrls.has(s.url)) {
          seenUrls.add(s.url);
          sources.push(s);
        }
      }

      res.json({
        id: interaction.id,
        status: interaction.status,
        error: interaction.error || null,
        thoughts,
        report: reportChunks.join('\n\n').trim(),
        sources,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 8. Animate Image Into Video (gemini-omni-1.2-flash via v1beta)
  app.post('/api/video/animate', upload.single('image'), async (req: Request, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please attach a source image (PNG, JPEG, or WEBP).' });
        return;
      }
      if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
        res.status(400).json({ error: `Unsupported image type: ${file.mimetype}` });
        return;
      }

      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt || prompt.length > 2000) {
        res.status(400).json({ error: 'Provide a motion prompt (max 2000 chars).' });
        return;
      }

      const aspectRatio = req.body?.aspectRatio === '9:16' ? '9:16' : '16:9';
      const mediaBetaAi = getMediaBetaAi();

      const interaction = await mediaBetaAi.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: [
            {
              type: 'image',
              mime_type: file.mimetype,
              data: file.buffer.toString('base64'),
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
          background: false,
          store: false,
          response_format: {
            type: 'video',
            aspect_ratio: aspectRatio,
          },
        } as never,
        { timeout: 300_000 }
      );

      const outputs = getInteractionContents(interaction);
      const vidOut = outputs.find((o) => o.type === 'video');
      if (!vidOut) {
        res.status(502).json({ error: 'Video model returned no video output.' });
        return;
      }

      if (typeof vidOut.data === 'string' && vidOut.data.length > 0) {
        const videoBuffer = Buffer.from(vidOut.data, 'base64');
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Content-Disposition', 'inline; filename="animated-telemetry.mp4"');
        res.send(videoBuffer);
        return;
      }

      if (typeof vidOut.uri === 'string') {
        const parsedUrl = new URL(vidOut.uri);
        if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'generativelanguage.googleapis.com') {
          res.status(502).json({ error: 'Blocked untrusted video output URI.' });
          return;
        }
        const dl = await fetch(parsedUrl.toString(), {
          headers: { 'x-goog-api-key': getApiKey() },
        });
        if (!dl.ok) {
          res.status(dl.status).json({ error: `Failed to fetch generated video (${dl.status})` });
          return;
        }
        const arrBuf = await dl.arrayBuffer();
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Content-Disposition', 'inline; filename="animated-telemetry.mp4"');
        res.send(Buffer.from(arrBuf));
        return;
      }

      res.status(502).json({ error: 'Video output contained neither inline data nor URI.' });
    } catch (err) {
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Frontend middleware / static dist hosting
  const distDir = path.resolve(__dirname, 'dist');
  const isProd =
    (process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE)) &&
    fs.existsSync(distDir);
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build artifacts not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
