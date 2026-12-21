"use client";

import { useState, type FormEvent } from "react";
import { generateReply } from "@/lib/gemini";
import {
  EXAMPLE_REVIEWS,
  MAX_NAME_LENGTH,
  MAX_REVIEW_LENGTH,
  TONES,
  validateReview,
  type ReviewInput,
  type Tone,
} from "@/lib/prompt";

const RATINGS = [1, 2, 3, 4, 5];

export default function ReplyAssistant() {
  const [businessName, setBusinessName] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [tone, setTone] = useState<Tone>("professionnel");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  function loadExample(example: ReviewInput) {
    setBusinessName(example.businessName);
    setRating(example.rating);
    setReview(example.review);
    setTone(example.tone);
    setReply("");
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input: ReviewInput = { businessName, rating, review, tone };
    const problem = validateReview(input);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setCopied(false);
    setLoading(true);
    try {
      setReply(await generateReply(input));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Copie impossible. Sélectionnez le texte et copiez-le à la main.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:py-12">
      <header className="mb-8 flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 font-serif text-2xl font-bold text-white"
        >
          P
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Plume</h1>
          <p className="text-sm text-slate-600">
            Répondez aux avis de vos clients, sans blocage de page blanche.
          </p>
        </div>
      </header>

      <main className="grid flex-1 gap-6 md:grid-cols-2">
        <form
          onSubmit={submit}
          className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div>
            <label
              htmlFor="business"
              className="mb-1 block text-sm font-medium"
            >
              Nom du commerce{" "}
              <span className="font-normal text-slate-500">(optionnel)</span>
            </label>
            <input
              id="business"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              maxLength={MAX_NAME_LENGTH}
              placeholder="Le Bistrot Cardamome"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <fieldset>
            <legend className="mb-1 block text-sm font-medium">
              Note du client
            </legend>
            <div className="flex gap-1" role="radiogroup" aria-label="Note du client">
              {RATINGS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} étoile${value > 1 ? "s" : ""} sur 5`}
                  onClick={() => setRating(value)}
                  className={`h-9 w-9 rounded-lg border text-lg leading-none ${
                    value <= rating
                      ? "border-amber-400 bg-amber-50 text-amber-500"
                      : "border-slate-200 text-slate-300 hover:border-slate-300"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500">{rating}/5</p>
          </fieldset>

          <div>
            <label htmlFor="review" className="mb-1 block text-sm font-medium">
              Avis du client
            </label>
            <textarea
              id="review"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              maxLength={MAX_REVIEW_LENGTH}
              rows={5}
              placeholder="Collez ici l’avis laissé par votre client…"
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-1 text-right text-xs text-slate-500">
              {review.length}/{MAX_REVIEW_LENGTH}
            </p>
          </div>

          <fieldset>
            <legend className="mb-1 block text-sm font-medium">
              Ton de la réponse
            </legend>
            <div className="flex flex-wrap gap-2">
              {TONES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={tone === option.value}
                  onClick={() => setTone(option.value)}
                  title={option.hint}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    tone === option.value
                      ? "border-indigo-700 bg-indigo-700 text-white"
                      : "border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-indigo-700 px-6 py-3 font-medium text-white hover:bg-indigo-600 disabled:opacity-60"
          >
            {loading ? "Rédaction en cours…" : "Rédiger la réponse"}
          </button>

          <div className="border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              Essayer avec un exemple
            </p>
            <div className="flex flex-col gap-2">
              {EXAMPLE_REVIEWS.map((example) => (
                <button
                  key={example.review}
                  type="button"
                  onClick={() => loadExample(example)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-left text-sm text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                >
                  {example.rating}★ · {example.businessName} ·{" "}
                  <span className="text-slate-500">{example.review}</span>
                </button>
              ))}
            </div>
          </div>
        </form>

        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Réponse proposée</h2>
            {reply && (
              <button
                type="button"
                onClick={copyReply}
                className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                {copied ? "Copié !" : "Copier"}
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-slate-500">Plume rédige une réponse…</p>
          ) : reply ? (
            <>
              <textarea
                aria-label="Réponse proposée"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={8}
                className="w-full flex-1 resize-y rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 leading-relaxed outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-2 text-xs text-slate-500">
                Vous pouvez modifier le texte avant de l’envoyer. Relisez-le
                toujours avant publication.
              </p>
            </>
          ) : (
            <p className="text-slate-500">
              Choisissez un exemple ou collez un avis, puis cliquez sur «
              Rédiger la réponse ». Le texte apparaîtra ici.
            </p>
          )}
        </section>
      </main>

      <footer className="mt-8 text-center text-xs text-slate-500">
        Plume utilise Gemini pour proposer un brouillon de réponse. Aucun avis
        n’est enregistré sur le serveur.
      </footer>
    </div>
  );
}
