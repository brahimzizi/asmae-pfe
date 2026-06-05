import type { AIProvider } from './AIProvider.js';
import { GeminiProvider } from './GeminiProvider.js';
import { OllamaProvider } from './OllamaProvider.js';

/** Retourne le fournisseur IA selon AI_PROVIDER dans .env. */
export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER ?? 'gemini';
  return provider === 'ollama' ? new OllamaProvider() : new GeminiProvider();
}

export type { AIProvider, AnalysisResult } from './AIProvider.js';
