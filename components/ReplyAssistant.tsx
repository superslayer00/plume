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
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-6 sm:px-8 sm:py-10">
      <header className="flex items-baseline justify-between gap-4 border-b border-ink pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
          Plume
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          Réponses aux avis clients
        </span>
      </header>

      <section className="grid gap-5 border-b border-rule py-8 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-10">
        <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl">
          Un brouillon de réponse
          <br />
          pour <em className="italic text-accent">chaque avis</em>.
        </h1>
        <p className="max-w-sm font-serif text-base leading-relaxed text-ink/75 md:justify-self-end md:text-right">
          Collez l’avis reçu, choisissez la note et le ton. Plume propose une
          réponse prête à relire et à envoyer.
        </p>
      </section>

      <main className="grid flex-1 gap-10 py-8 md:grid-cols-[1.05fr_0.95fr] md:gap-14">
        <form onSubmit={submit} className="flex flex-col gap-7">
          <div>
            <label
              htmlFor="business"
              className="mb-2 flex items-baseline gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
            >
              <span className="text-accent">01</span> Nom du commerce
              <span className="normal-case tracking-normal">(facultatif)</span>
            </label>
            <input
              id="business"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              maxLength={MAX_NAME_LENGTH}
              placeholder="Le Bistrot Cardamome"
              className="w-full border-0 border-b border-rule bg-transparent pb-2 font-serif text-xl outline-none placeholder:text-ink/25 focus:border-ink"
            />
          </div>

          <fieldset>
            <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="text-accent">02</span> Note du client
            </legend>
            <div
              className="flex items-center gap-1"
              role="radiogroup"
              aria-label="Note du client"
            >
              {RATINGS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} étoile${value > 1 ? "s" : ""} sur 5`}
                  onClick={() => setRating(value)}
                  className={`pb-1 font-serif text-3xl leading-none transition-colors ${
                    value <= rating
                      ? "text-accent"
                      : "text-ink/20 hover:text-ink/40"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="ml-3 font-mono text-xs text-muted">
                {rating} / 5
              </span>
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="review"
              className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
            >
              <span className="text-accent">03</span> Avis reçu
            </label>
            <textarea
              id="review"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              maxLength={MAX_REVIEW_LENGTH}
              rows={5}
              placeholder="Collez ici l’avis laissé par votre client…"
              className="w-full resize-y border border-rule bg-paper-light p-3 font-serif text-lg leading-relaxed outline-none placeholder:text-ink/30 focus:border-ink"
            />
            <p className="mt-1 text-right font-mono text-[10px] text-muted">
              {review.length} / {MAX_REVIEW_LENGTH}
            </p>
          </div>

          <fieldset>
            <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="text-accent">04</span> Ton de la réponse
            </legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {TONES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={tone === option.value}
                  onClick={() => setTone(option.value)}
                  title={option.hint}
                  className={`border-b pb-0.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                    tone === option.value
                      ? "border-accent text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && (
            <p
              role="alert"
              className="border-l-2 border-accent pl-3 font-mono text-xs leading-relaxed text-accent"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="self-start bg-ink px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-paper-light transition-colors hover:bg-accent disabled:opacity-50"
          >
            {loading ? "Rédaction…" : "Rédiger la réponse"}
          </button>

          <div className="border-t border-rule pt-5">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              Ou partir d’un exemple
            </p>
            <ol className="flex flex-col">
              {EXAMPLE_REVIEWS.map((example, index) => (
                <li
                  key={example.review}
                  className="border-b border-rule/70 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => loadExample(example)}
                    className="group flex w-full items-baseline gap-4 py-2.5 text-left"
                  >
                    <span className="font-mono text-[11px] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-[15px] leading-snug text-ink/80 group-hover:text-accent">
                      {example.rating}★ {example.businessName} —{" "}
                      <span className="italic">{example.review}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </form>

        <section className="flex min-h-[320px] flex-col md:border-l md:border-rule md:pl-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              Brouillon
            </h2>
            {reply && (
              <button
                type="button"
                onClick={copyReply}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent underline underline-offset-4 hover:text-ink"
              >
                {copied ? "Copié" : "Copier"}
              </button>
            )}
          </div>

          {loading ? (
            <p className="font-serif text-lg italic text-muted">
              Plume rédige une réponse…
            </p>
          ) : reply ? (
            <>
              <textarea
                aria-label="Réponse proposée"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={9}
                className="w-full flex-1 resize-y border border-rule bg-paper-light p-4 font-serif text-lg leading-[1.7] outline-none focus:border-ink"
              />
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-muted">
                Relisez et ajustez avant d’envoyer. L’IA peut se tromper.
              </p>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-start justify-center gap-4">
              <span aria-hidden className="font-serif text-4xl text-accent">
                ❦
              </span>
              <p className="max-w-xs font-serif text-xl italic leading-relaxed text-ink/70">
                La réponse apparaîtra ici, prête à être modifiée.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="flex flex-col gap-1 border-t border-ink pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:flex-row sm:justify-between">
        <span>Plume · Propulsé par Gemini</span>
        <span>Aucun avis n’est enregistré</span>
      </footer>
    </div>
  );
}
