# Frontend — Plateforme de réclamations universitaires

Application SPA construite avec React, TypeScript, Vite, Bootstrap et React Router, avec interception réseau optionnelle via MSW (Mock Service Worker).

## Prérequis

- **Node.js** `>= 24` et **npm** (ou exécution via Docker Compose depuis la racine du dépôt)

## Installation

Depuis le dossier `frontend/` :

```bash
npm install
```

Pour une installation reproductible en CI :

```bash
npm ci
```

## Lancement

- **Serveur de développement (avec proxy `/api` vers le backend)** :

  ```bash
  npm run dev
  ```

  L'application est accessible sur `http://localhost:5173`.

- **Serveur de développement avec mocks MSW activés** :

  ```bash
  npm run dev:mock
  ```

  _(Ou en définissant `VITE_USE_MSW=true` avant `npm run dev`.)_

## Autres commandes utiles

- `npm run lint` : analyse ESLint
- `npm run format:check` : vérification du formatage Prettier
- `npm run typecheck` : vérification TypeScript (`tsc --noEmit`)
- `npm test` : tests unitaires et d'intégration (Vitest + Testing Library + MSW)
- `npm run test:cov` : tests avec rapport de couverture
- `npm run build` : vérification TypeScript suivie du build de production (`dist/`)
- `npm run gen:api` : génération des types OpenAPI dans `src/api/schema.d.ts` depuis `../backend/openapi/schema.yml`
- `npm run e2e` : tests end-to-end Playwright

## Variables d'environnement

Ne jamais placer de secret dans une variable préfixée par `VITE_` (elles sont exposées dans le bundle client).

| Variable                | Défaut                    | Description                                                                                                                                                                 |
| ----------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_USE_MSW`          | _(non définie)_           | Définir à `'true'` pour démarrer le worker MSW dans le navigateur au chargement de l'application (`src/main.tsx`). Activée automatiquement par `npm run dev:mock`.          |
| `VITE_API_URL`          | _(vide — chemin relatif)_ | URL de base de l'API (ex. `http://localhost:8000`) utilisée par `apiFetch` (`src/api/client.ts`). Laisser vide en développement local pour passer par le proxy Vite `/api`. |
| `VITE_API_PROXY_TARGET` | `http://localhost:8000`   | Cible du proxy Vite pour les requêtes `/api` dans `vite.config.ts` (ex. `http://api:8000` dans Docker Compose).                                                             |
