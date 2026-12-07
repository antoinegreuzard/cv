# Carnet d’architecture

## Identité Git

Dans ce dépôt, utiliser `antoin.greuzard@gmail.com` comme adresse d’auteur et de committer. Vérifier l’adresse effective avec `git var GIT_AUTHOR_IDENT` et `git var GIT_COMMITTER_IDENT` avant un commit. Configurer l’adresse au niveau du dépôt avec `git config --local user.email antoin.greuzard@gmail.com`.

## Développement

- Utiliser SvelteKit, TypeScript et Sass. Le site est pré-rendu et le build statique est destiné à Cloudflare Pages.
- Décrire les évolutions du CV dans `specs/001-carnet-architecture/`. Les fiches de mission réutilisent `src/lib/MissionPage.svelte` et leurs données sont dans `src/lib/cv.ts`.
- Vérifier les changements avec `npm run check`, `npm run lint` et `npm test`. La configuration du build et les commandes locales sont dans `README.md`.
