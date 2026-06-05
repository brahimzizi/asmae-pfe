import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIProvider, AnalysisResult } from './AIProvider.js';

const ANALYSIS_PROMPT = (filename: string, text: string) => `
Tu es un assistant d'analyse documentaire pour une plateforme de gestion d'entreprise.
Analyse le document suivant et réponds UNIQUEMENT en JSON valide, sans markdown.

Nom du fichier : ${filename}
Contenu (extrait) :
---
${text.slice(0, 6000)}
---

Réponds avec ce format JSON exact :
{
  "summary": "résumé clair en 2-3 phrases",
  "suggestedCategory": "une parmi : Contrats, Factures, RH, Rapports, Juridique, Technique, Autre (ou null si non applicable)",
  "extractedFields": { "clé": "valeur" },
  "confidence": 0.85
}

Pour extractedFields, extrais les champs pertinents selon le type de document :
- Facture : montant_total, date_facture, fournisseur, numero_facture
- Contrat : parties, date_signature, duree, objet
- RH : nom_employe, poste, date_debut
- Rapport : periode, auteur, sujet_principal
- Si aucun champ pertinent : laisse extractedFields vide {}
`;

export class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI;
  private model: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY manquante dans .env');
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = process.env.GEMINI_MODEL ?? 'gemini-1.5-flash';
  }

  async analyzeDocument(text: string, filename: string): Promise<AnalysisResult> {
    const model = this.client.getGenerativeModel({ model: this.model });
    const result = await model.generateContent(ANALYSIS_PROMPT(filename, text));
    const raw = result.response.text().trim();

    try {
      // Nettoie le JSON si Gemini ajoute des backticks malgré la consigne.
      const clean = raw.replace(/^```json?\n?/, '').replace(/\n?```$/, '').trim();
      const parsed = JSON.parse(clean);
      return {
        summary: parsed.summary ?? 'Analyse indisponible',
        suggestedCategory: parsed.suggestedCategory ?? null,
        extractedFields: parsed.extractedFields ?? {},
        confidence: Number(parsed.confidence ?? 0.7),
        rawResponse: raw,
      };
    } catch {
      return {
        summary: raw.slice(0, 500),
        suggestedCategory: null,
        extractedFields: {},
        confidence: 0.3,
        rawResponse: raw,
      };
    }
  }

  async generate(prompt: string): Promise<string> {
    const model = this.client.getGenerativeModel({ model: this.model });
    const result = await model.generateContent(prompt);
    return result.response.text();
  }
}
