# Carnet d’architecture

CV web d’Antoine Greuzard, Lead Developer PHP. Le site reprend la maquette V2 et présente un parcours, deux cas techniques et une version téléchargeable du CV.

## Développement

Le projet utilise Node.js 24 et npm.

```sh
npm ci
npm run dev
```

Le contenu se modifie dans `src/lib/cv.ts` et dans `src/routes/+page.svelte`. La mise en page et les couleurs sont dans `src/lib/site.scss`. Le PDF distribuable dans `static/` a été expurgé du téléphone et de l’adresse e-mail.

## Vérifications

```sh
npx playwright install chromium
npm run check
npm run lint
npm test
```

`npm run format` applique Prettier. Les tests Playwright couvrent la navigation et le téléchargement sur ordinateur et mobile, en servant le build de production. GitHub Actions exécute ces vérifications sur les pushes et les pull requests.

## Spec Kit

La configuration générée se trouve dans `.specify/`. La spécification, le plan et les tâches de la première version sont dans `specs/001-carnet-architecture/`.

## Cloudflare Pages Free

Dans Cloudflare, créer un projet **Pages** et importer le dépôt GitHub. Les paramètres du build statique sont les suivants.

| Paramètre             | Valeur                   |
| --------------------- | ------------------------ |
| Branche de production | `main`                   |
| Commande de build     | `npm run build`          |
| Répertoire de sortie  | `build`                  |
| Version de Node.js    | `24` via `.node-version` |

Le projet utilise l’adaptateur statique de SvelteKit. Pour servir localement le résultat du build, lancer `npm run build` puis `npm run preview`.
