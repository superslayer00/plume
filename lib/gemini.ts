import {
  buildSystemPrompt,
  buildUserPrompt,
  type ReviewInput,
} from "./prompt";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models";

type GeminiPayload = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

export function buildRequest(input: ReviewInput) {
  return {
    systemInstruction: { parts: [{ text: buildSystemPrompt(input.tone) }] },
    contents: [{ role: "user", parts: [{ text: buildUserPrompt(input) }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 300 },
  };
}

export function extractReply(payload: GeminiPayload): string {
  const text = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) {
    throw new Error("Aucune réponse n’a été produite. Réessayez.");
  }
  return text;
}

export async function generateReply(input: ReviewInput): Promise<string> {
  const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!key) {
    throw new Error(
      "Clé API manquante. Ajoutez NEXT_PUBLIC_GEMINI_API_KEY dans .env.local.",
    );
  }
  const response = await fetch(
    `${API_URL}/${GEMINI_MODEL}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildRequest(input)),
    },
  );
  if (!response.ok) {
    throw new Error(
      `Le service n’a pas répondu correctement (code ${response.status}). Réessayez dans un instant.`,
    );
  }
  return extractReply(await response.json());
}
