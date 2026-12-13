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
npm audit --audit-level=high
```

`npm run format` applique Prettier. `npm test` lance Vitest, les tests des workflows Cloudflare avec des réponses GitHub et Cloudflare simulées, puis Playwright sur le build de production en Chromium ordinateur et mobile. Les scénarios Playwright couvrent les parcours existants, les réponses HTTP et les ressources du build, les budgets de chargement, l’accès aux seuls fichiers publics, les liens externes en HTTPS, les contrôles axe-core et la navigation au clavier.

Les budgets de premier chargement fixent par page des plafonds de 128 Kio au total, 20 Kio de HTML, 100 Kio de polices et huit requêtes. Les tailles sont mesurées après décompression pour obtenir des seuils reproductibles en CI.

GitHub Actions exécute le contrôle des types, le lint et toutes les suites à chaque push sur `main` et dans les pull requests vers `main`. L’audit npm fait échouer la CI à partir d’une vulnérabilité de sévérité élevée. [Audit npm](https://docs.npmjs.com/cli/v11/commands/npm-audit/)

## Spec Kit

La configuration générée se trouve dans `.specify/`. La spécification, le plan et les tâches de la première version sont dans `specs/001-carnet-architecture/`.

## Cloudflare Pages Free

Le projet Cloudflare Pages `carnet-architecture-antoine` est associé au dépôt `antoinegreuzard/cv`. À chaque push sur `main`, Cloudflare génère et publie le site. GitHub Actions exécute ses vérifications en parallèle. Si le build Cloudflare réussit, le site peut être publié avant la fin des tests. Les aperçus de pull request peuvent rester activés indépendamment. [Intégration Git de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/git-integration/)

| Réglage Cloudflare Pages                | Valeur          |
| --------------------------------------- | --------------- |
| Build command                           | `npm run build` |
| Build output                            | `build`         |
| Root directory                          | Vide            |
| Production branch                       | `main`          |
| Automatic production branch deployments | Activés         |
| Build system version                    | Version 3       |

Le système de build Cloudflare utilise la version de Node.js définie dans `.node-version`, comme GitHub Actions. L’onglet **Deployments** du projet Pages affiche les commits publiés et les journaux de build. [Image de build Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/build-image/)

Après chaque push sur `main`, le workflow **Suivi Cloudflare Pages** attend que Cloudflare confirme la publication du commit. Il inscrit le déploiement dans l’environnement `production` de GitHub avec les liens vers le site et les journaux Cloudflare. [Deployments sur GitHub](https://github.com/antoinegreuzard/cv/deployments)

À la fin du workflow **Tests** d’une pull request ouverte du dépôt vers `main`, **Suivi Cloudflare Pages** vérifie que le contrôle Cloudflare a réussi pour la branche et le dernier commit de la pull request. Il inscrit l’aperçu dans `preview-pr-<numéro>` avec l’URL propre au déploiement et les journaux Cloudflare. Le suivi utilise le jeton fourni par GitHub Actions.

Pour relancer le suivi, exécuter manuellement **Suivi Cloudflare Pages** sur `main`. Renseigner `pull_request` avec le numéro d’une PR ouverte pour enregistrer son aperçu ou laisser ce champ vide pour synchroniser la production. [Actions sur GitHub](https://github.com/antoinegreuzard/cv/actions)

Le workflow **Nettoyage des aperçus Cloudflare Pages** traite les pull requests de ce dépôt qui ciblent `main`. Il démarre après un push correspondant à une fusion ou après le signal de **Fermeture d’une pull request** pour une PR fermée sans fusion. Une exécution planifiée chaque heure rattrape les fermetures que GitHub n’a pas signalées. Pour relancer le nettoyage d’une PR fermée, lancer **Nettoyage des aperçus Cloudflare Pages** sur `main` et renseigner son numéro dans `pull_request`. [Actions sur GitHub](https://github.com/antoinegreuzard/cv/actions)

Le nettoyage se limite aux aperçus créés au plus tard à la fermeture ou à la fusion. Il conserve les aperçus si la PR a été rouverte, si la branche a reçu un nouveau commit ou si une PR ouverte utilise la branche ou son alias. La production reste accessible.

Avant de supprimer un aperçu déjà publié avec succès, le nettoyage automatique ou manuel vérifie son inscription dans `preview-pr-<numéro>`. Il réutilise l’entrée correspondant à l’identifiant Cloudflare ou enregistre l’aperçu avec le SHA publié et l’URL propre au déploiement. Si l’enregistrement échoue, l’aperçu reste disponible pour une relance.

Le nettoyage inclut un aperçu publié avant l’ouverture de la pull request lorsque le commit publié fait partie de cette pull request.

Le workflow vérifie dans Cloudflare l’absence de chaque aperçu par son identifiant, puis marque l’entrée GitHub correspondante comme inactive. L’entrée reste dans l’historique et GitHub peut afficher **Destroyed** pour cet aperçu temporaire. Une relance du nettoyage reprend une mise à jour de statut en échec. [Statuts de déploiement GitHub](https://docs.github.com/en/rest/deployments/statuses#create-a-deployment-status)

Le journal du nettoyage signale chaque inscription effectuée pendant le nettoyage. Dans GitHub Deployments, l’historique du déploiement correspondant conserve le statut `success` de la publication et le statut `inactive` ajouté après la suppression.

L’onglet Actions affiche séparément le signal de fermeture et l’exécution du nettoyage qui lui succède.

Cloudflare peut refuser la suppression du dernier aperçu d’une branche. Le workflow poursuit le nettoyage des autres aperçus et signale les suppressions en échec dans **Actions**. [Guide Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/api/#delete-old-deployments-after-a-week)

Dans l’environnement GitHub `cloudflare-pages-preview-cleanup`, réservé à `main`, renseigner la variable `CLOUDFLARE_PAGES_ACCOUNT_ID` avec l’identifiant du compte Cloudflare et le secret `CLOUDFLARE_PAGES_CLEANUP_TOKEN` avec un jeton limité à ce compte et à la permission **Pages Write**. Le nettoyage est suivi dans **Actions** avec `deployment: false`. [API Cloudflare Pages](https://developers.cloudflare.com/api/pages/deployments/methods/delete/)

Le site utilise `https://antoinegreuzard.fr/` comme URL publique. Le domaine racine doit être associé au projet `carnet-architecture-antoine` dans **Domaines personnalisés**. Sa zone DNS doit être active sur le même compte Cloudflare. Avant de modifier les serveurs de noms chez IONOS, recopier et vérifier les enregistrements existants dans Cloudflare, en particulier ceux de la messagerie IONOS. [Configuration des domaines personnalisés dans Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Modification des serveurs de noms chez IONOS](https://www.ionos.fr/assistance/domaines/utiliser-ses-propres-serveurs-de-noms/utiliser-son-propre-serveur-de-noms-pour-un-domaine/).

Pour servir localement le résultat du build, lancer `npm run build` puis `npm run preview`.
