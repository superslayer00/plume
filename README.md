# Plume — assistant de réponses aux avis clients

Petite application web pour les commerces (restaurants, salons, boutiques) :
elle rédige en quelques secondes un brouillon de réponse à un avis client,
dans le ton choisi (professionnel, chaleureux ou concis).

## Problème

Répondre à ses avis en ligne prend du temps, et beaucoup de commerçants ne
savent pas quoi écrire, surtout face à une critique. Plume part d'un avis et
de sa note, puis propose une réponse prête à relire et à copier.

## Fonctionnalités

- Formulaire simple : nom du commerce (optionnel), note de 1 à 5 étoiles,
  texte de l'avis, ton de la réponse.
- Appel à l'API Gemini (`gemini-3.5-flash-lite`) avec un prompt cadré : les
  règles interdisent les promesses commerciales et les détails inventés.
- Réponse affichée dans une zone modifiable, avec les boutons « Copier » et
  « Proposer une autre réponse ».
- Trois exemples d'avis pour tester l'application en un clic ; le formulaire
  est pré-rempli avec le premier.
- Validation côté client (avis trop court, trop long, note invalide).

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- API Gemini (Google AI) via `fetch`
- Firebase Hosting pour l'hébergement (export statique)
- Vitest pour les tests

## Ce que j'ai fait

- Prompts et validation isolés dans `lib/prompt.ts` (fonctions pures) avec
  tests.
- Appel à Gemini isolé dans `lib/gemini.ts` (`buildRequest`, `extractReply`,
  `generateReply`) avec tests.
- Interface dans `components/ReplyAssistant.tsx` : formulaire, exemples,
  réponse modifiable et copie.
- Design system généré avec le skill open source
  [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) :
  style suisse minimaliste, palette navy + vert, polices Outfit et Work Sans.
  Les tokens et règles sont dans `design-system/plume/` (`MASTER.md`,
  `tokens.css`, `tokens.json`) et repris dans `app/globals.css`.
- Clé API lue dans `NEXT_PUBLIC_GEMINI_API_KEY` (jamais dans le dépôt) et
  restreinte côté Google Cloud à l'API Generative Language et au domaine du
  site.

## Usage de l'IA

J'ai utilisé un assistant IA de code pour la structure du projet, du code et
les tests. J'ai vérifié chaque étape en local (lint, build, tests) et la
génération en ligne avec un appel réel à l'API Gemini.

## Limites

- Les avis ne sont pas enregistrés : l'application ne garde pas d'historique.
- La clé Gemini est utilisée depuis le navigateur (restreinte au domaine).
  Pour une version de production, il faudrait passer par une route serveur
  pour que la clé reste côté serveur.
- Le modèle peut se tromper : la réponse est un brouillon à relire.
- Un seul avis à la fois, pas d'import depuis Google Business ou Tripadvisor.

## Lancer en local

1. Copier `.env.example` en `.env.local` et mettre une clé API Gemini
   (`NEXT_PUBLIC_GEMINI_API_KEY`).
2. Lancer l'application :

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

Autres commandes :

```bash
npm test       # tests des prompts et de l'appel Gemini
npm run lint
npm run build
```

## Démo

Lien : https://plume-avis.web.app

Le site est hébergé sur Firebase Hosting (export statique de Next.js, voir
`next.config.ts` et `firebase.json`). Pour redéployer :

```bash
npm run build
firebase deploy
```

## Captures

| Accueil | Formulaire et réponse |
| --- | --- |
| ![Accueil](docs/plume-accueil.png) | ![Formulaire](docs/plume-formulaire.png) |

Captures prises sur la démo en ligne, en largeur ordinateur (1280 px).
