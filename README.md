# Carnet d’architecture

CV web d’Antoine Greuzard, Lead Developer PHP. Le site présente son parcours, trois fiches de mission et une version téléchargeable du CV.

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

`npm run format` applique Prettier. Les tests Playwright couvrent la navigation et le téléchargement sur ordinateur et mobile, en servant le build de production. GitHub Actions exécute ces vérifications à chaque push sur `main` et dans les pull requests vers `main`.

## Spec Kit

La configuration générée se trouve dans `.specify/`. La spécification, le plan et les tâches de la première version sont dans `specs/001-carnet-architecture/`.

## Cloudflare Pages Free

Après les tests sur `main`, GitHub Actions publie le dossier `build` testé par Playwright dans le projet Cloudflare Pages `carnet-architecture-antoine`. Le workflow téléverse directement les fichiers avec Wrangler. Il vérifie que le commit est toujours en tête de `main` avant la publication.

Les publications sont enregistrées dans l’environnement GitHub `production`, réservé à la branche `main`. Cet environnement utilise la variable Actions `CLOUDFLARE_ACCOUNT_ID` et le secret Actions `CLOUDFLARE_API_TOKEN`. Le jeton doit avoir la permission **Cloudflare Pages · Edit** sur le compte du projet.

Pour retrouver le commit publié et le lien du site, consulter l’[historique des déploiements](https://github.com/antoinegreuzard/cv/deployments). Pour relancer les vérifications et la publication du commit courant, exécuter le workflow **Tests et déploiement** sur `main`.

Pour servir localement le résultat du build, lancer `npm run build` puis `npm run preview`.
