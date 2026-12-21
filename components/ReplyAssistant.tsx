"use client";

import { useRef, useState, type FormEvent } from "react";
import { generateReply } from "@/lib/gemini";
import {
  EXAMPLE_REVIEWS,
  MAX_NAME_LENGTH,
  MAX_REVIEW_LENGTH,
  TONES,
  validateReview,
  type ReviewField,
  type ReviewInput,
  type ReviewProblem,
  type Tone,
} from "@/lib/prompt";

const RATINGS = [1, 2, 3, 4, 5];

const FEATURES = [
  {
    number: "01",
    title: "Un avis, une réponse",
    text: "Collez l’avis reçu et obtenez un brouillon en quelques secondes.",
  },
  {
    number: "02",
    title: "Trois tons au choix",
    text: "Professionnel, chaleureux ou concis, selon votre commerce.",
  },
  {
    number: "03",
    title: "Rien n’est enregistré",
    text: "Aucun compte. Copiez le texte, ajustez-le, envoyez-le.",
  },
];

const FIELD_STYLES =
  "mt-2 w-full border border-border bg-background px-3.5 text-base text-foreground placeholder:text-muted-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-invalid:border-destructive";

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11a.56.56 0 0 0 .47.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.72-2.88a.56.56 0 0 0-.59 0l-4.72 2.89a.56.56 0 0 1-.84-.61l1.28-5.39a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .47-.35L11.48 3.5Z" />
    </svg>
  );
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="9" y="9" width="11" height="11" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10 12h5M10 16h5" />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ReplyAssistant() {
  const [businessName, setBusinessName] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [tone, setTone] = useState<Tone>("professionnel");
  const [reply, setReply] = useState("");
  const [problem, setProblem] = useState<ReviewProblem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const businessRef = useRef<HTMLInputElement>(null);
  const firstStarRef = useRef<HTMLInputElement>(null);
  const reviewRef = useRef<HTMLTextAreaElement>(null);

  const nameProblem = problem?.field === "businessName" ? problem : null;
  const ratingProblem = problem?.field === "rating" ? problem : null;
  const reviewProblem = problem?.field === "review" ? problem : null;

  function clearProblem(field: ReviewField) {
    setProblem((current) => (current?.field === field ? null : current));
  }

  function loadExample(example: ReviewInput) {
    setBusinessName(example.businessName);
    setRating(example.rating);
    setReview(example.review);
    setTone(example.tone);
    setReply("");
    setProblem(null);
    setError("");
    setCopied(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input: ReviewInput = { businessName, rating, review, tone };
    const found = validateReview(input);
    if (found) {
      setProblem(found);
      if (found.field === "businessName") businessRef.current?.focus();
      else if (found.field === "review") reviewRef.current?.focus();
      else firstStarRef.current?.focus();
      return;
    }

    setProblem(null);
    setError("");
    setCopied(false);
    setLoading(true);
    try {
      setReply(await generateReply(input));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copie impossible. Sélectionnez le texte et copiez-le à la main.");
    }
  }

  const status = loading
    ? "Rédaction en cours."
    : reply
      ? "Réponse proposée prête."
      : "";

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center bg-primary font-heading text-base font-semibold text-on-primary"
            >
              P
            </span>
            <span className="font-heading text-xl font-semibold tracking-tight">
              Plume
            </span>
          </div>
          <span className="hidden text-sm text-muted-foreground sm:block">
            Assistant de réponses aux avis clients
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6 lg:px-8">
        <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Pour les commerces
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              Répondez à vos avis clients en quelques secondes.
            </h1>
          </div>
          <p className="text-base leading-relaxed text-muted-foreground lg:col-span-5">
            Collez un avis reçu, indiquez la note et choisissez le ton. Plume
            rédige un brouillon de réponse que vous pouvez ajuster avant de
            l’envoyer.
          </p>
        </section>

        <section
          aria-label="Comment ça marche"
          className="grid gap-6 border-b border-border py-8 sm:grid-cols-3 sm:gap-8"
        >
          {FEATURES.map((feature) => (
            <div key={feature.number}>
              <p className="font-heading text-xs font-semibold tracking-[0.14em] text-primary">
                {feature.number}
              </p>
              <h2 className="mt-2 font-heading text-base font-semibold">
                {feature.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {feature.text}
              </p>
            </div>
          ))}
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <form
            noValidate
            onSubmit={submit}
            className="border border-border bg-card p-5 sm:p-8 lg:col-span-7"
          >
            <h2 className="font-heading text-xl font-semibold">
              L’avis client
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Renseignez l’avis reçu, puis choisissez le ton de la réponse.
            </p>

            <div className="mt-6 flex flex-col gap-6">
              <div>
                <label htmlFor="business" className="text-sm font-medium">
                  Nom du commerce{" "}
                  <span className="font-normal text-muted-foreground">
                    (facultatif)
                  </span>
                </label>
                <input
                  ref={businessRef}
                  id="business"
                  value={businessName}
                  onChange={(event) => {
                    setBusinessName(event.target.value);
                    clearProblem("businessName");
                  }}
                  maxLength={MAX_NAME_LENGTH}
                  autoComplete="organization"
                  placeholder="Le Bistrot Cardamome"
                  aria-invalid={nameProblem ? true : undefined}
                  aria-describedby={nameProblem ? "business-error" : undefined}
                  className={`${FIELD_STYLES} h-12`}
                />
                {nameProblem && (
                  <p
                    id="business-error"
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                  >
                    {nameProblem.message}
                  </p>
                )}
              </div>

              <fieldset aria-describedby={ratingProblem ? "rating-error" : undefined}>
                <legend className="text-sm font-medium">
                  Note du client
                </legend>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {RATINGS.map((value) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        ref={value === 1 ? firstStarRef : undefined}
                        type="radio"
                        name="rating"
                        value={value}
                        checked={rating === value}
                        onChange={() => {
                          setRating(value);
                          clearProblem("rating");
                        }}
                        aria-label={`${value} étoile${value > 1 ? "s" : ""} sur 5`}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex h-11 w-11 items-center justify-center border transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 ${
                          value <= rating
                            ? "border-primary bg-primary text-on-primary"
                            : "border-border bg-card text-muted-foreground hover:border-primary"
                        }`}
                      >
                        <StarIcon className="h-5 w-5" />
                      </span>
                    </label>
                  ))}
                  <span
                    aria-hidden="true"
                    className="ml-2 text-sm text-muted-foreground"
                  >
                    {rating} / 5
                  </span>
                </div>
                {ratingProblem && (
                  <p
                    id="rating-error"
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                  >
                    {ratingProblem.message}
                  </p>
                )}
              </fieldset>

              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="review" className="text-sm font-medium">
                    Avis du client
                  </label>
                  <span className="text-xs text-muted-foreground">
                    {review.length} / {MAX_REVIEW_LENGTH} caractères
                  </span>
                </div>
                <textarea
                  ref={reviewRef}
                  id="review"
                  value={review}
                  onChange={(event) => {
                    setReview(event.target.value);
                    clearProblem("review");
                  }}
                  maxLength={MAX_REVIEW_LENGTH}
                  rows={5}
                  placeholder="Collez ici l’avis laissé par votre client…"
                  aria-invalid={reviewProblem ? true : undefined}
                  aria-describedby={reviewProblem ? "review-error" : undefined}
                  className={`${FIELD_STYLES} resize-y py-3 leading-relaxed`}
                />
                {reviewProblem && (
                  <p
                    id="review-error"
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                  >
                    {reviewProblem.message}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="text-sm font-medium">
                  Ton de la réponse
                </legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {TONES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={tone === option.value}
                      onClick={() => setTone(option.value)}
                      className={`h-12 cursor-pointer border px-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                        tone === option.value
                          ? "border-primary bg-primary text-on-primary"
                          : "border-border bg-card text-foreground hover:border-primary hover:bg-muted"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {TONES.find((option) => option.value === tone)?.hint}.
                </p>
              </fieldset>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-accent px-6 text-base font-semibold text-on-accent transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {loading && (
                  <SpinnerIcon className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                )}
                {loading ? "Rédaction en cours…" : "Rédiger la réponse"}
              </button>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <p className="text-sm font-medium">Ou partir d’un exemple</p>
              <div className="mt-3 flex flex-col gap-2">
                {EXAMPLE_REVIEWS.map((example) => (
                  <button
                    key={example.review}
                    type="button"
                    onClick={() => loadExample(example)}
                    className="cursor-pointer border border-border bg-card p-3 text-left transition-colors duration-200 hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span className="flex items-baseline gap-2">
                      <span className="font-heading text-xs font-semibold text-primary">
                        {example.rating}/5
                      </span>
                      <span className="text-sm font-medium">
                        {example.businessName}
                      </span>
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-muted-foreground">
                      {example.review}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </form>

          <section
            aria-labelledby="result-title"
            className="flex min-h-[420px] flex-col border border-border bg-card p-5 sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="result-title"
                className="font-heading text-xl font-semibold"
              >
                Réponse proposée
              </h2>
              {reply && !loading && (
                <button
                  type="button"
                  onClick={copyReply}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 border border-border px-3 text-sm font-medium transition-colors duration-200 hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {copied ? (
                    <CheckIcon className="h-4 w-4 text-accent" />
                  ) : (
                    <CopyIcon className="h-4 w-4" />
                  )}
                  <span aria-live="polite">{copied ? "Copié" : "Copier"}</span>
                </button>
              )}
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {status}
            </p>

            {error && (
              <p
                role="alert"
                className="mt-4 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            {loading ? (
              <div
                aria-busy="true"
                className="mt-5 flex flex-1 flex-col gap-3"
              >
                <div className="h-4 w-full animate-pulse bg-muted motion-reduce:animate-none" />
                <div className="h-4 w-11/12 animate-pulse bg-muted motion-reduce:animate-none" />
                <div className="h-4 w-4/5 animate-pulse bg-muted motion-reduce:animate-none" />
                <div className="h-4 w-full animate-pulse bg-muted motion-reduce:animate-none" />
                <div className="h-4 w-2/3 animate-pulse bg-muted motion-reduce:animate-none" />
              </div>
            ) : reply ? (
              <>
                <textarea
                  aria-label="Réponse proposée"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={9}
                  className="mt-5 min-h-[240px] w-full flex-1 resize-y border border-border bg-background p-4 text-base leading-relaxed text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Vous pouvez modifier ce texte avant de l’envoyer. Relisez-le
                  toujours avant publication.
                </p>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
                <DocumentIcon className="h-8 w-8 text-muted-foreground" />
                <p className="font-medium">La réponse apparaîtra ici</p>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Remplissez le formulaire, puis cliquez sur « Rédiger la
                  réponse ».
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Plume — brouillons de réponses aux avis clients</span>
          <span>Propulsé par Gemini · Aucun avis n’est enregistré</span>
        </div>
      </footer>
    </div>
  );
}
