import type { AIProvider, AnalysisResult } from './AIProvider.js';

/**
 * Fournisseur IA local via Ollama (Llama, Mistral...).
 * Zéro coût, fonctionne hors ligne.
 * Installer Ollama : https://ollama.ai — puis : ollama pull llama3.1
 */
export class OllamaProvider implements AIProvider {
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL ?? 'llama3.1';
  }

  private async chat(prompt: string): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, prompt, stream: false }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json() as { response: string };
    return data.response;
  }

  async analyzeDocument(text: string, filename: string): Promise<AnalysisResult> {
    const prompt = `Analyse ce document d'entreprise et réponds en JSON valide uniquement.\n\nFichier: ${filename}\nContenu:\n${text.slice(0, 4000)}\n\nJSON: {"summary":"...","suggestedCategory":"...","extractedFields":{},"confidence":0.8}`;
    const raw = await this.chat(prompt);
    try {
      const clean = raw.replace(/^```json?\n?/, '').replace(/\n?```$/, '').trim();
      const parsed = JSON.parse(clean);
      return {
        summary: parsed.summary ?? 'Analyse indisponible',
        suggestedCategory: parsed.suggestedCategory ?? null,
        extractedFields: parsed.extractedFields ?? {},
        confidence: Number(parsed.confidence ?? 0.6),
        rawResponse: raw,
      };
    } catch {
      return { summary: raw.slice(0, 400), suggestedCategory: null, extractedFields: {}, confidence: 0.3, rawResponse: raw };
    }
  }

  async generate(prompt: string): Promise<string> {
    return this.chat(prompt);
  }
}
