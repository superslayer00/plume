import { afterEach, describe, expect, it } from "vitest";
import { buildRequest, extractReply, generateReply } from "./gemini";
import type { ReviewInput } from "./prompt";

const input: ReviewInput = {
  businessName: "Le Bistrot Cardamome",
  rating: 5,
  review: "Accueil très chaleureux et plats délicieux, je reviendrai !",
  tone: "chaleureux",
};

describe("buildRequest", () => {
  it("envole le prompt système et l’avis dans la requête", () => {
    const body = buildRequest(input);
    expect(body.systemInstruction.parts[0].text).toContain("chaleureux");
    expect(body.contents[0].parts[0].text).toContain("Accueil très chaleureux");
    expect(body.generationConfig.maxOutputTokens).toBeGreaterThan(0);
  });
});

describe("extractReply", () => {
  it("assemble les morceaux de texte de la réponse", () => {
    const text = extractReply({
      candidates: [{ content: { parts: [{ text: "Merci " }, { text: "beaucoup !" }] } }],
    });
    expect(text).toBe("Merci beaucoup !");
  });

  it("lève une erreur si la réponse est vide", () => {
    expect(() => extractReply({})).toThrow(/pas renvoyé de réponse/);
    expect(() =>
      extractReply({ candidates: [{ content: { parts: [{ text: "  " }] } }] }),
    ).toThrow(/pas renvoyé de réponse/);
  });
});

describe("generateReply", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  });

  it("demande une clé API si elle manque", async () => {
    delete process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    await expect(generateReply(input)).rejects.toThrow(/Clé API manquante/);
  });
});
