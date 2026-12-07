# Carnet d’architecture

## Développement

- Utiliser SvelteKit, TypeScript et Sass. Le site est pré-rendu et le build statique est destiné à Cloudflare Pages.
- Décrire les évolutions du CV dans `specs/001-carnet-architecture/`. Les fiches de mission réutilisent `src/lib/MissionPage.svelte` et leurs données sont dans `src/lib/cv.ts`.
- Vérifier les changements avec `npm run check`, `npm run lint` et `npm test`. La configuration du build et les commandes locales sont dans `README.md`.
