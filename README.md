# Apps de révision — V2 bêta

Applications de révision de français et de latin, hébergées sur GitHub Pages.

## Graffigny
- Production (branche `main`, V1) : https://navarc34.github.io/apps-revision/fr/graffigny/
- Développement (branche `dev-chatgpt`, V2) : [code Graffigny](https://github.com/navarc34/apps-revision/tree/dev-chatgpt/fr/graffigny)
- Pour prévisualiser cette branche, utiliser un serveur HTTP local (VS Code Live Server ou `python -m http.server 8000` depuis la racine). **GitHub Pages publie actuellement `main`, pas `dev-chatgpt`.**

## Architecture V2
```text
shared/
  vendor/react.production.min.js
  vendor/react-dom.production.min.js
  revision-engine.js  # historique, intervalles, sélection quotidienne, statistiques
  ui.js               # quatre exercices et composants React réutilisables
  styles.css          # design commun de la V2
fr/graffigny/
  index.html          # point d'entrée GitHub Pages
  data.js             # 118 items, IDs et tags
  app.js              # navigation, révision du jour, thèmes, tableau de bord
```

## Principes
- Trois niveaux : basique, avancé, expert. Le niveau supérieur reste accessible avec un conseil de progression (pas de verrou).
- Quatre exercices conservés : flashcards, QCM, vrai/faux, citations. **Pas de saisie libre**.
- Une session quotidienne de 12 items : révisions arrivées à échéance en priorité, puis erreurs, questions nouvelles, consolidations.
- Après erreur : revoir à partir de 15 minutes ; après réussite : 1, 3, 7 jours puis allongement graduel jusqu'à 30 jours.
- Historique et échéances enregistrés **localement** par navigateur (pas de compte ni synchronisation multi-appareils).
- Maîtrise estimée par item. Les anciens meilleurs scores V1 sont conservés dans `legacyScores` à la première ouverture, mais **ne sont pas transformés artificiellement en résultats par item**.
- L'identifiant d'un item doit rester stable après publication : ne pas réordonner le tableau de questions existant sans remplacer les IDs générés à partir des positions par des IDs explicites.
- Styles V2 et utilitaires nécessaires à la V1 regroupés dans `shared/styles.css` ; aucun CDN requis pour le rendu.
- Analytics V1 conservés sans changement de finalité ; RGPD et stratégie de télémétrie à revoir ultérieurement.

## Vérifications effectuées
- Analyse syntaxique JavaScript des six scripts, sans erreur.
- Contrôle des 118 items et de l'unicité des 118 identifiants.
- Validation structurelle des QCM, vrai/faux et citations.
- Simulation du suivi par item et de la sélection d'une session de 12 questions.

**À faire avant une fusion dans main** : vérification de non-régression visuelle des quatre exercices après remplacement du CDN par le CSS local, test mobile / clavier, amélioration des flashcards encore trop longues.

## Publier plus tard
Une fois la V2 validée, fusionner `dev-chatgpt` dans `main`. Aucun déploiement en production n'est effectué par cette branche.

## Français — portail et Rimbaud V1 (12 décembre 2026)
- Portail : `fr/index.html`, navigation par séquence, méthodologie et grammaire. Les URL existantes sont conservées.
- Rimbaud : `fr/rimbaud/` (112 activités accessibles, 22 poèmes, 4 rubriques, sans niveaux ; 75 activités conservées en réserve pour une phase ultérieure). Le moteur commun utilise `window.REVISION_APP_ID` défini avant son chargement ; par défaut, il conserve la clé historique Graffigny. Rimbaud n’envoie pas de télémétrie.
- Contraction : `fr/methodologie/contraction/`, import de `navarc34/test-app` (main, blob 2c4a543cb220fbe74e73fe92feb2a69fd17a15a2). Double montage React et beacon Cloudflare supprimés, lien retour ajouté. Tailwind CDN et suivi Apps Script conservés.
- Recette locale : `python -m http.server 8000`, puis http://localhost:8000/fr/. Tester les liens, les quatre rubriques et leurs formats, les sessions de 12 questions, la persistance et la réinitialisation indépendante des deux œuvres, puis les modules de contraction sur ordinateur et mobile.
- Avant fusion : vérifier la divergence de main et dev-chatgpt, préserver les modifications de production. Aucun changement de main dans ce chantier.
