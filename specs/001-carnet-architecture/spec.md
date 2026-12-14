# Spécification du Carnet d’architecture

## Parcours

- En ouvrant l’accueil, le lecteur découvre l’audit EDF, le rôle de Lead Developer PHP d’Antoine Greuzard et les accès aux expériences et au CV.
- L’accueil présente une grille EDF avec trois points à vérifier, leur impact et la validation prévue. La fiche dédiée détaille les étapes de l’audit et les livrables.
- Les trois fiches de mission reprennent les cartes reliées et le fond quadrillé de l’accueil pour résumer le rôle exercé, puis détaillent la démarche.
- L’accueil donne accès aux trois fiches juste après la grille d’audit EDF, avant la chronologie des expériences.
- La chronologie fait ressortir trois étapes du parcours, du développement web au rôle de lead et référent technique, avec les périodes propres à chaque expérience.
- Depuis les décisions techniques, le lecteur peut ouvrir la fiche France Compétences et suivre le rôle de référent technique sur les trois sites WordPress, de l’analyse à la livraison.
- Depuis les décisions techniques, le lecteur peut ouvrir la fiche DGAC et découvrir le travail sur les applications Symfony, les échanges avec le client et l’accompagnement d’un développeur.
- La section « Compétences et pratiques » relie les compétences exercées chez EDF, France Compétences et à la DGAC à leurs fiches de mission.
- La section « À propos de ce site » présente les choix techniques, les tests et la publication sur Cloudflare Pages.
- Les pages publiques déclarent leur URL canonique et leurs métadonnées de partage sur `https://antoinegreuzard.fr/`. Le sitemap, `robots.txt` et les données structurées du build statique utilisent le même domaine.
- Le lecteur peut parcourir les expériences, consulter deux cas issus de missions réelles et rejoindre les profils LinkedIn et GitHub.
- Sur mobile, les liens vers les sections sont visibles dès l’accueil et la page se lit sur une colonne.
- Les liens d’ancre défilent progressivement et signalent la section atteinte. Avec la réduction des animations activée, le déplacement est immédiat.

## Exigences

- Reprendre la V2 avec le fond ivoire, les titres droits, les liens soulignés et le schéma annoté.
- Croiser le CV fourni et LinkedIn pour présenter le parcours. Utiliser une version distribuable du PDF.
- Générer un site statique avec SvelteKit, TypeScript et Sass pour Cloudflare Pages Free.
- Publier automatiquement le site sur Cloudflare Pages à chaque push sur `main` via l’intégration Git.
- Répertorier dans l’onglet **Deployments** de GitHub les publications de production et les aperçus des pull requests ouvertes du dépôt vers `main` confirmés par Cloudflare Pages.
- Supprimer automatiquement les aperçus Cloudflare Pages et leurs entrées dans GitHub Deployments après la fermeture ou la fusion des pull requests du dépôt vers `main`. Conserver les aperçus des pull requests ouvertes et les déploiements de production.
- Conserver le plan et les tâches dans Spec Kit et les vérifications dans GitHub Actions.

## Critères d’acceptation

- Le titre, les expériences, les décisions et les liens de contact sont présents dans le HTML généré.
- La navigation et le téléchargement du PDF fonctionnent sur ordinateur et sur un écran de 320 px.
- Le build produit un fichier `build/index.html` et le PDF téléchargeable.
- La CI couvre les réponses HTTP du build, les budgets de chargement, la sécurité des ressources et liens publics, ainsi que l’usage au clavier et les règles d’accessibilité vérifiables par axe-core.
- La CI audite les dépendances npm et simule les réponses GitHub et Cloudflare pour vérifier le suivi et le nettoyage des déploiements.
- Cloudflare Pages génère le dossier `build` et affiche le commit publié en production dans l’historique des déploiements.
- Le déploiement GitHub de production affiche le SHA publié par Cloudflare Pages et donne accès au site ainsi qu’aux journaux Cloudflare.
- Après les tests d’une pull request ouverte, son aperçu Cloudflare confirmé figure dans l’environnement GitHub `preview-pr-<numéro>` avec le SHA publié, l’URL de cet aperçu et les journaux Cloudflare.
- Avant de supprimer les aperçus d’une pull request fermée, avec ou sans fusion, le nettoyage enregistre les aperçus déjà publiés avec succès qui manquent dans GitHub Deployments. Chaque entrée identifie l’aperçu Cloudflare et le SHA publié. Un aperçu reste disponible si son enregistrement échoue. Une relance réutilise l’entrée existante.
- Le nettoyage retire les aperçus éligibles créés au plus tard à la fermeture ou à la fusion de la pull request. Les aperçus des pull requests ouvertes ou rouvertes, ceux qui partagent leur alias et le site public restent accessibles.
- Le nettoyage planifié traite les pull requests fermées sans fusion dont le signal de fermeture a été omis.
- Après confirmation de l’absence de l’aperçu dans Cloudflare, le nettoyage marque son entrée GitHub comme inactive si nécessaire, puis la supprime de GitHub Deployments. Une relance reprend la suppression des entrées déjà inactives.
- L’accueil servi sur `https://antoinegreuzard.fr/` déclare cette adresse comme URL canonique.
