import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const STYLE_DIRECTIVES: Record<string, string> = {
  'macos-sculpted':
    'macOS Sonoma sculpted 3D tactile icon style, satin-machined materials, soft directional top-left studio rim light, subtle physical depth, rich smooth surface gradients, Apple Human Interface Guidelines aesthetic',
  'minimal-vector':
    'ultra-clean minimalist geometric vector icon, crisp Swiss graphic precision, high-contrast flat and subtle duotone planes, bold silhouette instantly recognizable at 16x16 pixels',
  'industrial-hardware':
    'Dieter Rams / Braun inspired industrial hardware object, brushed anodized aluminum, matte charcoal elastomers, single high-contrast functional accent mark, realistic diffused overhead studio lighting',
  'glass-optics':
    'frosted architectural glass and optical prism layers, crisp specular refractions, luminous translucent depth over a rich dark studio surface, ultra-clean edges',
  'isometric-craft':
    'clean isometric 3D micro-object resting cleanly at center, crisp architectural lighting, refined matte ceramic and anodized metal textures, uncluttered silhouette',
  'monochrome-glyph':
    'high-contrast monochrome developer tool icon, deep obsidian charcoal background with razor-sharp machined silver-white geometric emblem, timeless minimalist utility feel',
};

const VARIANT_ANGLES = [
  'Primary iconic interpretation: iconic centered focal emblem with balanced symmetry and clean visual hierarchy.',
  'Minimalist geometric interpretation: distill the concept into a bolder, simpler abstract mark with stronger contrast for small 16px taskbar legibility.',
  'Tactile material interpretation: emphasize physical depth, layered studio lighting, and refined metallic or ceramic surface craft.',
];

function buildIconPrompt(params: {
  prompt: string;
  appName?: string;
  style?: string;
  palette?: string;
  variantIndex?: number;
}): string {
  const styleText =
    STYLE_DIRECTIVES[params.style || 'macos-sculpted'] ||
    STYLE_DIRECTIVES['macos-sculpted'];
  const paletteClause = params.palette?.trim()
    ? `Color palette direction: ${params.palette.trim()}.`
    : 'Use a refined, cohesive color palette with strong foreground-to-background contrast.';
  const appContext = params.appName?.trim()
    ? `Desktop application name (for conceptual inspiration only, DO NOT render text): "${params.appName.trim()}".`
    : '';
  const variantCue =
    typeof params.variantIndex === 'number'
      ? VARIANT_ANGLES[params.variantIndex % VARIANT_ANGLES.length]
      : VARIANT_ANGLES[0];

  return [
    `Design a professional 1:1 square desktop application icon artwork.`,
    `Subject: ${params.prompt.trim()}.`,
    appContext,
    `Visual style: ${styleText}.`,
    paletteClause,
    variantCue,
    `CRITICAL COMPOSITION RULES:`,
    `- Fill 100% of the square frame edge-to-edge with the icon's background surface/gradient. Do NOT draw an outer white frame, drop shadow border, or pre-cut rounded square silhouette—the entire 1:1 canvas IS the icon surface.`,
    `- Center the main symbol cleanly inside the middle 62% safe zone so it crops gracefully into macOS squircles, Windows tiles, and circular Linux launchers.`,
    `- Keep shapes bold and uncluttered so the icon stays legible down to 16x16px.`,
    `- Zero text, zero letters, zero watermarks unless explicitly requested in the subject.`,
  ]
    .filter(Boolean)
    .join('\n');
}

function extractImageFromResponse(response: {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        inlineData?: { data?: string; mimeType?: string };
        text?: string;
      }>;
    };
  }>;
}): { dataUrl: string; mimeType: string } | null {
  const parts = response.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      const mimeType = part.inlineData.mimeType || 'image/png';
      return {
        dataUrl: `data:${mimeType};base64,${part.inlineData.data}`,
        mimeType,
      };
    }
  }
  return null;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message:
        'API key is not configured. Please check Settings > Secrets to verify your API key.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API key was rejected or lacks permission. Please check your selected API key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Rate limit or quota reached for image generation. Please wait a moment or check billing on your selected API key.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to generate icon artwork.',
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/icons/concepts', async (req, res) => {
    try {
      const appName = typeof req.body?.appName === 'string' ? req.body.appName.trim() : '';
      const description =
        typeof req.body?.description === 'string' ? req.body.description.trim() : '';

      if (!appName && !description) {
        res.status(400).json({ error: 'Provide an application name or description.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Brainstorm 3 distinct, iconic desktop application icon concepts for an app named "${appName || 'Untitled Desktop App'}" described as: "${description || appName}".
Each concept should use a single clear, memorable visual metaphor that reads well at both 16px and 512px without relying on text.
Choose suggestedStyle strictly from: macos-sculpted, minimal-vector, industrial-hardware, glass-optics, isometric-craft, monochrome-glyph.`,
        config: {
          systemInstruction:
            'You are a senior macOS and desktop iconography designer. Return concise, concrete physical/geometric visual metaphors—never clichés or generic clipart.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'Short 2-4 word concept title',
                },
                visualMetaphor: {
                  type: Type.STRING,
                  description: 'One concise sentence explaining why this symbol fits the app',
                },
                prompt: {
                  type: Type.STRING,
                  description: 'Concrete visual subject description for image generation (no text)',
                },
                suggestedStyle: {
                  type: Type.STRING,
                  description: 'One of the allowed style IDs',
                },
                palette: {
                  type: Type.STRING,
                  description: 'Short color palette description like "Deep navy, satin silver, warm amber"',
                },
              },
              required: ['title', 'visualMetaphor', 'prompt', 'suggestedStyle', 'palette'],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim());
      res.json({ concepts: Array.isArray(parsed) ? parsed.slice(0, 3) : [] });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/icons/generate', async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const appName = typeof req.body?.appName === 'string' ? req.body.appName.trim() : '';
      const style = typeof req.body?.style === 'string' ? req.body.style : 'macos-sculpted';
      const palette = typeof req.body?.palette === 'string' ? req.body.palette.trim() : '';
      const quality = req.body?.quality === 'high' ? 'high' : 'standard';
      const requestedCount = Number(req.body?.count) || 1;
      const count = Math.min(Math.max(Math.floor(requestedCount), 1), 3);

      if (!prompt) {
        res.status(400).json({ error: 'Please describe the icon subject before generating.' });
        return;
      }

      const ai = getGeminiClient();
      const model =
        quality === 'high' ? 'gemini-nano-banana-2.1' : 'gemini-3.1-flash-lite-image';

      const labels = ['Primary Concept', 'Simplified Geometry', 'Tactile Material'];

      const tasks = Array.from({ length: count }, async (_, idx) => {
        const composedPrompt = buildIconPrompt({
          prompt,
          appName,
          style,
          palette,
          variantIndex: idx,
        });

        const response = await ai.models.generateContent({
          model,
          contents: {
            parts: [{ text: composedPrompt }],
          },
          config: {
            imageConfig:
              quality === 'high'
                ? { aspectRatio: '1:1', imageSize: '2K' }
                : { aspectRatio: '1:1' },
          },
        });

        const image = extractImageFromResponse(response);
        if (!image) {
          throw new Error('Model did not return an image. Try clarifying your icon prompt.');
        }

        return {
          dataUrl: image.dataUrl,
          mimeType: image.mimeType,
          variantLabel: count === 1 ? 'Generated Icon' : labels[idx] || `Variant ${idx + 1}`,
          model,
        };
      });

      const icons = await Promise.all(tasks);
      res.json({ icons });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/icons/edit', async (req, res) => {
    try {
      const imageDataUrl =
        typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';
      const instruction =
        typeof req.body?.instruction === 'string' ? req.body.instruction.trim() : '';
      const quality = req.body?.quality === 'high' ? 'high' : 'standard';

      if (!imageDataUrl || !instruction) {
        res.status(400).json({ error: 'An active icon and a refinement instruction are required.' });
        return;
      }

      const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        res.status(400).json({ error: 'Invalid image format provided for refinement.' });
        return;
      }

      const [, mimeType, base64Data] = match;
      const ai = getGeminiClient();
      const model =
        quality === 'high' ? 'gemini-nano-banana-2.1' : 'gemini-3.1-flash-lite-image';

      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: `Refine this 1:1 desktop application icon according to the following direction: "${instruction}".
Maintain a crisp, edge-to-edge full-bleed square background surface with NO outer border or white margin, centered focal emblem legible at small desktop sizes, and clean studio craft.`,
            },
          ],
        },
        config: {
          imageConfig:
            quality === 'high'
              ? { aspectRatio: '1:1', imageSize: '2K' }
              : { aspectRatio: '1:1' },
        },
      });

      const image = extractImageFromResponse(response);
      if (!image) {
        res.status(500).json({ error: 'Refinement did not return an image. Please try again.' });
        return;
      }

      res.json({
        dataUrl: image.dataUrl,
        mimeType: image.mimeType,
        model,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`appicons server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
