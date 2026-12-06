import { GoogleGenerativeAI } from '@google/generative-ai';

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export class MissingApiKeyError extends Error {
  constructor() {
    super('GEMINI_API_KEY が設定されていません');
    this.name = 'MissingApiKeyError';
  }
}

/**
 * Returns a Gemini GenerativeModel. Model name comes from GEMINI_MODEL.
 * @param {{ googleSearch?: boolean }} [opts]
 */
export function getModel({ googleSearch = false } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new MissingApiKeyError();
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    ...(googleSearch ? { tools: [{ googleSearch: {} }] } : {}),
  });
}

/** Generates text for a single prompt. */
export async function generateText(prompt, opts) {
  const result = await getModel(opts).generateContent(prompt);
  return result.response.text().trim();
}

/** Strips code fences and parses the first JSON object/array in the text. */
export function extractJson(text, kind = 'object') {
  const cleaned = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();
  const re = kind === 'array' ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match = cleaned.match(re);
  if (!match) return null;
  return JSON.parse(match[0]);
}
