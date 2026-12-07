# Plan d’implémentation

Une route pré-rendue regroupe le parcours et les coordonnées publiques. Les données éditoriales sont typées dans `src/lib/cv.ts`. Un menu HTML natif et des liens d’ancre permettent la navigation sans hydratation. Le schéma de l’audit EDF est construit en CSS.

Les styles Sass et les polices locales transposent la V2 sur ordinateur et mobile. Le PDF fourni est préparé pour téléchargement avec les coordonnées privées retirées.

Le build statique est vérifié avec Svelte Check, ESLint, Prettier, Vitest et Playwright. GitHub Actions reproduit la validation sur les changements du dépôt.
