# Plan d’implémentation

Une route pré-rendue regroupe le parcours et les coordonnées publiques. Les données éditoriales sont typées dans `src/lib/cv.ts`. Un menu HTML natif et des liens d’ancre permettent la navigation sans hydratation. Le schéma de l’audit EDF est construit en CSS.

Les styles Sass et les polices locales transposent la V2 sur ordinateur et mobile. Le PDF fourni est préparé pour téléchargement avec les coordonnées privées retirées.

Le build statique est vérifié avec Svelte Check, ESLint, Prettier, Vitest et Playwright. Playwright vérifie notamment les URL canoniques générées. GitHub Actions reproduit la validation sur les changements du dépôt.

Playwright teste aussi les réponses du build, les ressources chargées, les budgets de poids, la navigation au clavier et les règles WCAG vérifiables par axe-core. Les tests de sécurité vérifient la publication des seuls fichiers publics et les liens externes en HTTPS. GitHub Actions audite les dépendances npm et signale les vulnérabilités de sévérité élevée ou critique par un échec du job.

Les scripts de suivi et de nettoyage Cloudflare exécutés par GitHub Actions sont testés avec des réponses d’API simulées. Les scénarios vérifient la sélection du commit et de l’aperçu, l’enregistrement des entrées manquantes avant la suppression, la déduplication et la reprise du nettoyage après un échec.

Cloudflare Pages suit la branche `main` du dépôt GitHub. À chaque push, son système de build v3 utilise la version de Node.js de `.node-version`, exécute `npm run build` à la racine du dépôt et publie le dossier `build` sur le domaine du site.

Le workflow **Suivi Cloudflare Pages** attend le résultat du contrôle Cloudflare pour le commit poussé sur `main`. Après confirmation de la publication, il enregistre le déploiement de production dans GitHub avec le jeton Actions fourni par GitHub.

Après le workflow **Tests** d’une pull request ouverte du dépôt vers `main`, **Suivi Cloudflare Pages** vérifie la réussite du contrôle Cloudflare pour sa branche et son dernier commit. Le suivi enregistre l’aperçu dans l’environnement GitHub `preview-pr-<numéro>` avec l’URL propre au déploiement et les journaux Cloudflare. La relance manuelle sur `main` accepte le numéro d’une PR ouverte pour synchroniser son aperçu.

Le workflow **Nettoyage des aperçus Cloudflare Pages** vérifie que le commit poussé sur `main` correspond à la fusion d’une pull request provenant du dépôt. Pour une PR interne vers `main` fermée sans fusion, le workflow **Fermeture d’une pull request** signale son numéro dans le nom d’exécution. Ce signal s’exécute avec des permissions vides, sans récupérer le code ni transmettre d’artefact. Le nettoyage reçoit l’événement `workflow_run` sur `main` et compare les métadonnées de l’exécution à la PR relue via l’API GitHub. Les identifiants Cloudflare sont fournis par l’environnement GitHub `cloudflare-pages-preview-cleanup`, réservé à `main`.

Le nettoyage vérifie que la PR est toujours fermée et limite la sélection aux aperçus créés au plus tard à la date de fermeture ou de fusion. Il protège les aperçus des PR ouvertes et contrôle l’identifiant du déploiement de production actif avant toute suppression. Une exécution planifiée chaque heure réexamine les PR fermées sans fusion, notamment lorsque GitHub omet le signal d’une PR en conflit. La relance manuelle sur `main` accepte le numéro d’une PR fermée, avec ou sans fusion.

Le contrôle des alias remplace chaque caractère non alphanumérique du nom de branche par un tiret et conserve les tirets consécutifs avant la troncature à 28 caractères. Il accepte aussi la variante de l’alias que Cloudflare attribue en ajoutant un tiret suivi de quatre lettres minuscules ou chiffres. Le nettoyage compare l’alias normalisé et les alias attribués à l’aperçu avec les alias normalisés des PR ouvertes.

Avant la suppression d’un aperçu déjà publié avec succès, le nettoyage vérifie son entrée dans `preview-pr-<numéro>` à partir de l’identifiant Cloudflare. Il utilise le jeton fourni par GitHub Actions pour enregistrer les entrées manquantes avec le SHA publié et l’URL propre à l’aperçu. Si l’enregistrement échoue, l’aperçu est conservé et peut être traité à la relance.

Un échec d’enregistrement ou un refus de suppression est signalé dans le journal. Le workflow traite ensuite les autres aperçus éligibles et indique les échecs en fin d’exécution.

Après le nettoyage automatique ou manuel, le workflow vérifie l’absence de chaque aperçu de `preview-pr-<numéro>` auprès de l’API Cloudflare grâce à son identifiant. Il ajoute le statut GitHub `inactive` si nécessaire, puis supprime l’entrée via l’API GitHub. Une relance reprend une désactivation ou une suppression GitHub en échec.
