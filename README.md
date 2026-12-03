# Arabiyya — application d'apprentissage de l'arabe

Application progressive en français pour étudier l'arabe littéraire moderne (fuṣḥā), avec des aperçus du levantin (libano-syrien). Version 4.1 : 229 modules (dont 29 unités B1 intensives supplémentaires ; 200 unités précédentes conservées) (12 A2, 12 B1 et 12 B2), exercices, conjugaisons, vocabulaire et révisions.

## Utiliser l'application

- En ligne : une fois GitHub Pages activé, ouvrir **https://moidor.github.io/arabiyya/**.
- Sur Android : ouvrir ce site dans Chrome, puis choisir **Installer l'application** ou **Ajouter à l'écran d'accueil** dans le menu du navigateur.
- Sur ordinateur : ouvrir le même site dans Chrome ou Edge, ou lancer `LANCER_SUR_WINDOWS.bat` dans le dossier téléchargé.

## Activer GitHub Pages

Dans **Settings → Pages** du dépôt, sélectionner **GitHub Actions** comme source. Le workflow `.github/workflows/deploy.yml` prépare et publie automatiquement le site à chaque commit sur `main`. Suivre l’état dans l’onglet **Actions**.

## Lecture audio en arabe (fonction toujours dépendante du système)

Dans **Réglages → Lecture audio en arabe**, cliquer sur **Actualiser les voix**, sélectionner une voix si elle est disponible, puis sur **Tester la voix arabe**.

- Si aucune voix arabe n’est trouvée, installer une voix arabe dans les paramètres de synthèse vocale du téléphone ou de l’ordinateur.
- Sur Android, ouvrir le site dans Chrome, vérifier la synthèse vocale et le volume multimédia.
- Sur Windows, vérifier les langues et composants vocaux dans **Paramètres → Heure et langue**.
- Le résultat dépend des voix installées et du navigateur. Arabiyya 2.2 ne contient pas encore d’enregistrements humains ni de serveur de synthèse vocale.
- Après une mise à jour, recharger le site si l’ancienne interface reste en cache.

## Préparation B1 / LILATE — entraînement non officiel

L'onglet **Préparation B1** donne accès à 29 situations supplémentaires, à quatre simulations de lecture (16 questions autocorrigées), à la rédaction personnelle et à un exercice d'interaction orale avec enregistrement local temporaire si le microphone est autorisé.

**Important :** les résultats des QCM ne constituent pas une évaluation du niveau CECRL. Les rédactions ne sont pas automatiquement corrigées et les enregistrements ne sont ni transcrits ni notés. Pour préparer sérieusement le LILATE, ajouter une compréhension de documents sonores authentiques et des échanges notés par un enseignant/examinateur.

La fonction **Exporter mes progrès** sauvegarde les résultats des quiz et les brouillons des simulations, mais **pas** les enregistrements audio qui doivent être téléchargés manuellement.

## Suivi de progression

Les progrès sont sauvegardés **localement dans le navigateur**. Pour changer d'appareil ou de navigateur, utiliser **Réglages → Exporter mes progrès**, puis importer la sauvegarde depuis le nouvel appareil. Il n'y a pas encore de synchronisation automatique.

## Notes pédagogiques

Le calendrier et le score des quiz sont indicatifs : ils n'attestent pas officiellement un niveau CECRL. Les équivalents levantins sont des aides à la compréhension, sans graphie dialectale unique. Les synthèses vocales dépendent du navigateur et ne remplacent pas une prononciation vérifiée par un locuteur.

## Structure

- `index.html` : entrée de l'application
- `courses.js` : contenu pédagogique, à enrichir sans modifier les identifiants existants
- `app.js` / `styles.css` : interface interactive
- `sw.js` / `manifest.webmanifest` / `assets/` : installation PWA
- `VERIFIER_MODULES.html` : diagnostic des cours chargés

Licence : non définie à ce stade.

## Renforcement A1/A2 (version 4.2)

- Les 50 unités A1 et les 50 unités A2 existantes ont un atelier supplémentaire de conjugaison, deux scénarios guidés d'interaction, des points de grammaire complémentaires et 550 nouvelles questions en tout.
- L'entrée « Bilans A1 / A2 » donne accès à dix évaluations progressives, cinq par niveau : chacune comprend un texte original, quatre questions de compréhension écrite, une consigne de rédaction et un rôle oral.
- Les résultats de lecture sont autocorrigés. Les productions écrites et orales ne sont pas notées automatiquement. La compréhension orale ne peut pas être certifiée à partir de texte lu ou de voix synthétique non vérifiée.
- La progression se conserve dans le navigateur sous les identifiants des modules préexistants ; les réponses aux bilans sont incluses dans l'export JSON des progrès.

## Suivi manuel et historique (version 4.3)

Chaque module comporte **Marquer comme terminé** / **Terminé — annuler**. Le tableau de bord additionne les modules terminés manuellement ou avec quiz réussi à 80 %, et indique séparément combien de quiz ont été validés. La fin manuelle ne vaut pas certification CECRL.

Les changements d'écran alimentent l'historique du navigateur : le bouton Précédent de la souris ou du navigateur revient à l'écran précédent. Les données restent locales et sont exportées avec le JSON des progrès.

## Saisie arabe à la souris (version 4.4)

Un **clavier arabe virtuel** est disponible sous toutes les zones de saisie arabe des leçons et des évaluations : rédactions A1/A2, simulations B1 et réponses libres des quiz. Il suffit de cliquer sur les lettres, les variantes de hamza ou les signes de vocalisation pour les insérer à la position du curseur.

Les signes comprennent la fatḥa (َ), la kasra (ِ), la ḍamma (ُ), le sukūn (ْ), la shadda (ّ), les trois tanwīn (ً ٍ ٌ) et l'alif suscrit (ٰ). Pour vocaliser, cliquer après la consonne puis sur le signe ; un mot peut comporter plusieurs signes combinés.

Des boutons **Espace**, **Effacer**, **Ligne** (rédactions) et les signes de ponctuation sont inclus. Cliquer sur **Masquer** réduit le clavier. La saisie déclenche le mécanisme normal d'enregistrement local des textes, sans stockage externe et sans modification de la sauvegarde existante.

## Dictionnaire Arabiyya (version 4.5)

L'onglet **Dictionnaire** permet de chercher par mot arabe (avec ou sans voyelles), traduction française, classe grammaticale et niveau. Il regroupe les mots et verbes des 229 cours existants (avec leurs maṣdar), les noms dotés d'un pluriel explicite et des compléments sur les couleurs et les mois.

**Provenance des données** : « Cours Arabiyya » désigne les éléments tirés des modules existants ; « Complément ... reconstitué, non transcrit » désigne des entrées ajoutées pour les thèmes de conversations anciennes connus par récapitulatifs. Les anciennes conversations et leurs documents Word n'ont pas pu être récupérés intégralement : l'application ne présente pas ces reconstitutions comme une copie exacte des tableaux originaux. Les pluriels de couleurs sont rares ou contextuels ; les formes doivent être enseignées avec les accords.

### Ancien tableau de substantifs (version 4.5.1)

Le filtre **Source → Ancien tableau** affiche les 58 fiches issues de l’extrait retrouvé. Les doublons sont regroupés et les graphies ont été revues. Les fiches déjà issues des cours conservent leur lien vers le module. Cet extrait ne restitue pas les parties manquantes du tableau.
