import { describe, expect, it } from "vitest";
import {
  buildSystemPrompt,
  buildUserPrompt,
  EXAMPLE_REVIEWS,
  validateReview,
  type ReviewInput,
} from "./prompt";

const validInput: ReviewInput = {
  businessName: "Le Bistrot Cardamome",
  rating: 2,
  review: "La cuisine était bonne mais l’attente a été très longue.",
  tone: "professionnel",
};

describe("validateReview", () => {
  it("accepte un avis valide", () => {
    expect(validateReview(validInput)).toBeNull();
  });

  it("refuse un avis vide ou trop court", () => {
    expect(validateReview({ ...validInput, review: "   " })).toMatch(/court/);
    expect(validateReview({ ...validInput, review: "Bof" })).toMatch(/court/);
  });

  it("refuse un avis trop long", () => {
    expect(
      validateReview({ ...validInput, review: "a".repeat(2001) }),
    ).toMatch(/long/);
  });

  it("refuse une note hors de 1 à 5", () => {
    expect(validateReview({ ...validInput, rating: 0 })).toMatch(/note/);
    expect(validateReview({ ...validInput, rating: 6 })).toMatch(/note/);
  });

  it("refuse un nom de commerce trop long", () => {
    expect(
      validateReview({ ...validInput, businessName: "a".repeat(81) }),
    ).toMatch(/nom/);
  });
});

describe("prompts", () => {
  it("adapte le style au ton choisi", () => {
    expect(buildSystemPrompt("concis")).toContain("une à deux phrases");
    expect(buildSystemPrompt("chaleureux")).toContain("chaleureux et humain");
  });

  it("transmet le nom du commerce, la note et l’avis", () => {
    const prompt = buildUserPrompt(validInput);
    expect(prompt).toContain("Le Bistrot Cardamome");
    expect(prompt).toContain("Note : 2/5");
    expect(prompt).toContain(validInput.review);
  });

  it("utilise un nom par défaut si le commerce n’est pas renseigné", () => {
    expect(buildUserPrompt({ ...validInput, businessName: " " })).toContain(
      "ce commerce",
    );
  });

  it("fournit des exemples valides", () => {
    for (const example of EXAMPLE_REVIEWS) {
      expect(validateReview(example)).toBeNull();
    }
  });
});
