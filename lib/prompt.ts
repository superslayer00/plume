export type Tone = "professionnel" | "chaleureux" | "concis";

export const TONES: { value: Tone; label: string; hint: string }[] = [
  { value: "professionnel", label: "Professionnel", hint: "Poli et posé" },
  { value: "chaleureux", label: "Chaleureux", hint: "Proche et humain" },
  { value: "concis", label: "Concis", hint: "Droit au but" },
];

export const MAX_REVIEW_LENGTH = 2000;
export const MAX_NAME_LENGTH = 80;

export type ReviewInput = {
  businessName: string;
  rating: number;
  review: string;
  tone: Tone;
};

export type ReviewField = "businessName" | "rating" | "review";

export type ReviewProblem = { field: ReviewField; message: string };

const TONE_STYLES: Record<Tone, string> = {
  professionnel: "Ton professionnel, poli et posé, sans familiarité.",
  chaleureux:
    "Ton chaleureux et humain, comme un commerçant qui connaît ses clients.",
  concis: "Ton direct et concis : une à deux phrases courtes.",
};

export function validateReview(input: ReviewInput): ReviewProblem | null {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return {
      field: "rating",
      message: "Choisissez une note entre 1 et 5 étoiles.",
    };
  }
  const review = input.review.trim();
  if (review.length < 10) {
    return {
      field: "review",
      message: "L’avis est trop court (10 caractères minimum).",
    };
  }
  if (review.length > MAX_REVIEW_LENGTH) {
    return {
      field: "review",
      message: `L’avis est trop long (${MAX_REVIEW_LENGTH} caractères maximum).`,
    };
  }
  if (input.businessName.trim().length > MAX_NAME_LENGTH) {
    return {
      field: "businessName",
      message: `Le nom du commerce est trop long (${MAX_NAME_LENGTH} caractères maximum).`,
    };
  }
  return null;
}

export function buildSystemPrompt(tone: Tone): string {
  return [
    "Tu aides un commerce à répondre aux avis laissés par ses clients.",
    `Style demandé : ${TONE_STYLES[tone]}`,
    "Règles :",
    "- Réponds en français, à la première personne du pluriel (nous).",
    "- Remercie le client et reprends un point précis de son avis.",
    "- Excuse-toi sincèrement si la note est basse, sans te justifier à l’excès.",
    "- Ne promets rien que le commerce ne peut pas garantir (remboursement, geste commercial).",
    "- N’invente aucun détail : ni nom du client, ni plat, ni adresse.",
    "- Donne uniquement le texte de la réponse, sans guillemets ni titre.",
  ].join("\n");
}

export function buildUserPrompt(input: ReviewInput): string {
  const name = input.businessName.trim() || "ce commerce";
  return [
    `Commerce : ${name}`,
    `Note : ${input.rating}/5`,
    `Avis du client : ${input.review.trim()}`,
  ].join("\n");
}

export const EXAMPLE_REVIEWS: ReviewInput[] = [
  {
    businessName: "Le Bistrot Cardamome",
    rating: 5,
    review:
      "Accueil très chaleureux et plats délicieux. Le service a été rapide, je reviendrai avec plaisir !",
    tone: "chaleureux",
  },
  {
    businessName: "Le Bistrot Cardamome",
    rating: 2,
    review:
      "La cuisine était bonne mais l’attente a été très longue : 40 minutes pour deux plats.",
    tone: "professionnel",
  },
  {
    businessName: "Salon Élise",
    rating: 4,
    review:
      "Très contente de ma coupe, équipe gentille. Petit bémol sur le retard au rendez-vous.",
    tone: "concis",
  },
];
