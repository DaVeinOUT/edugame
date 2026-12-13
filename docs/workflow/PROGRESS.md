# État de reprise — EDUCA

## 13 décembre 2026 — Vérification de `bf36a04` et derniers textes Élo

Relecture du commit de Codex (tanière commune, Chez Kaya, sons). Aucune ressource distante pendant le jeu, anciennes sauvegardes lisibles, champs `kaya*` validés à l'import, repli sans WebGL, mouvements réduits et fichiers du cache vérifiés. Deux assertions retirées dans les tests, chacune remplacée par une vérification plus stricte.

Défaut de mon lot du 9 décembre : l'aide adulte (« L'Élo bienveillant », « record » de l'enfant), la note du tableau de classe, `guide.html` et `confidentialite.html` parlaient encore de l'Élo ou d'un record affiché qui n'existe plus. Textes corrigés dans `js/screens/adult.js`, `guide.html` et `confidentialite.html` ; la politique de confidentialité mentionne toujours l'estimation conservée sur l'appareil.

Test instable reproduit : « image absente : le mot à construire reste masqué » échouait environ une fois sur quatre (`.prompt-card img` introuvable), car le blocage des images pouvait interrompre le premier chargement et déclencher le repli trop tôt. `tests/e2e/support-activities.test.mjs` attend maintenant la fin du premier chargement ; assertions inchangées ; six passages consécutifs réussis.

`npm run release` puis `node scripts/release.mjs --check` : `educa-a1c5f27107`, 844 fichiers. `npm test` 163/163, `npm run test:e2e` sous Brave 57/57. Déploiement GitHub du lot de 355 images réussi ; celui de `bf36a04` était en cours lors du contrôle.

## 13 décembre 2026 — Bulle de consigne de Kaya

Dans `css/app.css` et `js/ui/caption.js`, la consigne prend la largeur du texte dans une bulle brune centrée. Le portrait de Kaya et le haut-parleur ambré restent en place pendant le défilement. Toute la bulle déclenche la réécoute. Dans l’exercice oui/non à 685 × 702, la disposition côte à côte de l’image et du bouton audio laisse 55 px entre les commandes et la consigne courte, contre environ 6 px avant correction.

Après revue indépendante, ajout dans `tests/e2e/support-activities.test.mjs` du contrôle de l’espace disponible et de la lecture des longues consignes au clavier. Deux audits axe ont signalé une zone de défilement sans focus. Le bouton porte maintenant le défilement et les deux audits passent. Vérification hors ligne sur Brave à 320, 390 et 685 px, avec les deux fonds. Une consigne longue reste sous les commandes sur ces trois formats.

`npm test` réussit les 163 tests et `npm run test:e2e` filtré par `--test-name-pattern` les 11 parcours ciblés, dont le clavier et le mode lecteur d’écran. `npm run release`, `node scripts/release.mjs --check`, `node scripts/build-site.mjs "$OUT"` et `git diff --check` réussis. Cache `educa-676758c318` vérifié sur le port 8766. Prochaine vérification sur tablette physique, faire défiler au doigt une longue consigne puis toucher la bulle pour la réécouter.

## 13 décembre 2026 — Masquer et afficher Kaya en leçon

Dans `css/kaya.css`, les commandes « Masquer Kaya » et « Afficher Kaya » reprennent le libellé sur fond transparent et le chevron de l’accueil. La largeur laisse le texte sur une seule ligne et la cible mesure 44 px de haut. Le fond doux conserve un contraste adapté. Aucun changement de comportement ou de données.

Fond crème reproduit avant correction. Contrôle hors ligne sur Brave des deux états à 320, 390 et 685 px, avec et sans fond doux. `tests/e2e/kaya.test.mjs` vérifie le fond, les dimensions et les deux actions au clavier. `npm test` réussit les 163 tests et `npm run test:e2e` filtré par `--test-name-pattern` les 10 parcours ciblés, dont la leçon au clavier. Revue indépendante effectuée.

`npm run release`, `node scripts/release.mjs --check`, `node scripts/build-site.mjs "$OUT"` et `git diff --check` réussis. Version locale `educa-cb9028fd43` servie sur le port 8766. Prochaine vérification lors de la recette tactile sur tablette physique.

## 13 décembre 2026 — Options de Kaya dans la tanière

Sur l’accueil, le déclencheur crème de 36 px recouvrait le coussin. Dans `css/app.css`, le coussin est désormais placé sous les pattes et disparaît avec Kaya. Dans `css/kaya.css`, le libellé repose directement sur le sol, avec un chevron ambré, un menu brun et des cibles de 44 px. La commande compacte des leçons reste inchangée. Après revue, le contour clavier s’éclaircit quand Kaya est masqué et devient brun sur fond doux.

`npm test` réussit les 163 tests. `npm run test:e2e` filtré par `--test-name-pattern` réussit 10 parcours sur Brave. Le test de `tests/e2e/kaya.test.mjs` vérifie aussi le libellé et la taille de la cible. Quatre parcours ciblés sur le clavier, les options et le masquage réussissent après le dernier ajustement de contraste. Vérifications visuelles ouvert et fermé à 320, 685 et 1024 px, avec un contrôle supplémentaire du fond doux. Sur le site local hors ligne, masquage, retour du focus par Échap et réaffichage vérifiés.

`npm run release`, `node scripts/release.mjs --check`, `node scripts/build-site.mjs "$OUT"` et `git diff --check` réussis. Version locale `educa-3d81184e46` sur le port 8766. Prochaine vérification sur tablette physique lors de la recette tactile.

## 13 décembre 2026 — Repère réservé à « Qui joue ? »

Retrait du badge de l’accueil et de l’aperçu à la création dans `js/screens/hub.js` et `js/screens/welcome.js`. L’animal reste visible et les gains restent sous le prénom. Seul `js/screens/profiles.js` affiche le repère. Attribution et sauvegardes inchangées.

Les nouveaux contrôles de `tests/e2e/{smoke,reliability}.test.mjs` ont reproduit les deux affichages avant correction. `npm test` réussit les 163 tests. Le lancement filtré de `npm run test:e2e` via `NODE_OPTIONS` est resté bloqué et a été interrompu. Relance directe avec `node --test --test-name-pattern` sur Brave, cinq parcours réussis dans `cards`, `smoke` et `reliability` (dont clavier et profils protégés), puis audit enfant réussi dans `a11y`. Revue indépendante sans défaut signalé.

`npm run release`, `node scripts/release.mjs --check`, `node scripts/build-site.mjs "$OUT"` et `git diff --check` réussis. Version locale `educa-7d427f809d` sur le port 8766. Vérification hors ligne à 685 × 702 avec 7 étoiles sur l’accueil et « Étoile, repère 1 » sur le sélecteur. Prochaine vérification sur tablette lors de la recette habituelle avec deux enfants ayant le même animal.

## 13 décembre 2026 — Une tanière commune et des commandes sans émojis

Le profil se crée en choisissant l’animal et l’âge, puis le prénom facultatif. Retour revient à l’âge. L’espace des grands ne propose plus d’univers. La tanière utilise le mur terre cuite et le sol brun de `DESIGN.md`, les autres écrans ont un fond crème. Le fond doux, les polices et les autres aménagements restent individuels. Le champ historique `universe` reste compatible avec les sauvegardes v1 et v2 et ne commande plus l’affichage. Les identifiants des animaux, cartes et réponses sont inchangés.

Sur l’accueil à 685 × 702, les 181 px de « lettres muettes » dépassaient du cube de 92 px et l’album agrandissait la vignette de 160 px à 290 px. Le cube accueille les groupes de une à trois lettres ou un livre, avec l’intitulé sous Jouer. L’album utilise l’image locale de 640 px et revient à la vignette si le grand fichier manque. Les titres de la carte ouverte et de l’introduction ont été contrôlés à 320 px. Les cartes sans mot d’appui emploient leurs exemples. Le repère de profil reste distinct du compteur d’étoiles.

Les réécoutes et les autres commandes utilisent des SVG locaux ou un intitulé. Les réponses Oui et Non portent chacune un signe et un mot. Les 21 phrases utilisent les illustrations locales dans leur ordre d’origine et trois pictogrammes complémentaires. Si une image manque, le repli garde le mot évalué masqué et l’écoute est disponible pour les options illustrées. La révision a aussi rétabli la couleur des points de progression, le centrage des commandes audio et le rôle accessible du groupe d’étoiles. Sur les écrans courts, la disposition des réponses et des boutons tient compte de la place du sous-titre.

Fichiers principaux dans `js/screens/`, `js/activities/`, `js/ui/{theme,icons,pictures,cards,fx}.js`, `js/core/{questions,schema}.js`, `css/{app,cards}.css`, `index.html`, `manifest.json`, `guide.html`, `confidentialite.html`, `sw.js` et `tests/e2e/{a11y,cards,reliability,smoke,support-activities}.test.mjs`.

Vérifications locales sur Brave. `npm test` réussit les 163 tests unitaires. Les contrôles ciblés couvrent la création protégée, le changement de profil entre les trois anciens univers, la netteté à double densité, les deux réécoutes, les scènes de lecture et une illustration indisponible. Sonde Playwright sur les 66 étapes en Andika, Nunito et OpenDyslexic avec espacement maximal à 320 px, sans débordement constaté pour le cube, le titre d’introduction et la pastille des cartes. Captures à 685 × 702 et 320 × 640 dans un contexte isolé.

Après `npm run release`, `node scripts/release.mjs --check` confirme `educa-b4e6caeda4`, 844 fichiers. `node scripts/build-site.mjs "$OUT"` réassemble le site local servi sur le port 8766. Vérification des fichiers du cache et de `sw.js` par comparaison binaire puis création d’un profil, chargement de l’illustration et réécoute en mode hors ligne. Aucune publication.

Avec `CHROMIUM_PATH` défini, `npm run test:e2e` réussit les 57 parcours, dont la leçon au clavier seul. Durant ce passage, les dimensions des boutons d’âge, la taille du graphème d’introduction et la priorité CSS des points de progression ont été ajustées. Les audits axe de l’accueil et de la leçon avec et sans fond doux ont été rejoués avec succès. Une mesure prise trop tôt au redimensionnement de la page a été reproduite et synchronisée avec le nouveau format et le chargement des polices. Le test ciblé des réécoutes passe trois fois de suite, avec son assertion sur la place de la consigne conservée. `git diff --check` réussi.

Prochaine vérification sur tablette physique — contrôler le toucher et la lisibilité des pictogrammes avec VoiceOver ou TalkBack. La validation automatique a utilisé Brave et des profils de test isolés.

## 13 décembre 2026 — Chez Kaya intégré au jeu local

Depuis l’accueil, le bouton « Chez Kaya » ouvre l’écran du jeu `den`. « Jouer » conserve le focus et sa destination pédagogique. Vivant propose le regard, les oreilles, la respiration et le profil. Attachant ajoute les caresses, le papillon, la sieste et le réveil. Compagnon, ouvert par défaut, ajoute les retrouvailles et un essai de lecture sans score. Le temps actif est compté et le plafond quotidien s’applique. Les trois cartes de la tanière sont des exemples et ne changent pas l’album.

Le salut au toucher et les six bruitages utilisent le contexte audio local. La bulle de l’accueil permet d’entendre le son du jour lorsqu’il existe. La tanière ne synthétise aucune phrase et lit uniquement les fichiers humains « ananas », « lion », « moto » et « lama » sur demande. Le mode silencieux de l’appareil et le réglage lecteur d’écran donnent accès à une variante de mémoire visuelle. Les autres leçons conservent leurs consignes pédagogiques. Les champs facultatifs de confort `kayaLevel`, `kayaSounds`, `kayaCard` et `kayaGame` sont complétés à la lecture des profils existants et contrôlés à l’import. Aucun accès aux données de la démo autonome.

Intégration dans `index.html`, `css/den.css`, `js/screens/{index,hub,den}.js`, `js/services/{kaya-sounds,voice}.js`, `js/ui/{den-template,kaya,kaya-3d,kaya-den-3d}.js`, `js/core/schema.js`, `guide.html`, `confidentialite.html` et `sw.js`. Le moteur et le GLB v3 existants restent locaux. Six poses PNG issues de `docs/design/propositions-accueil/img/` sont copiées dans `assets/kaya/` pour le repli sans WebGL. Aucun nouveau dossier de ressources ni dépendance. Environ 1,37 Mo ajoutés pour les nouveaux fichiers de l’application, dont 1,31 Mo pour les poses.

Vérifications sur Brave avec `CHROMIUM_PATH` défini. `npm test` réussit les 163 tests. `npm run test:e2e` réussit les 50 parcours présents au lancement, dont la leçon au clavier seul. Les deux contrôles ajoutés ensuite (axe dans la tanière, plafond quotidien avec MP3 absent) font partie du contrôle ciblé suivant. `node --test --test-concurrency=1 --test-name-pattern='Chez Kaya' tests/e2e/{a11y,kaya}.test.mjs` réussit les cinq parcours ciblés, y compris les profils distincts, le clavier, axe, l’absence du MP3, le plafond quotidien, le modèle absent, la perte WebGL et la reprise hors ligne. La revue a conduit à couper un enregistrement tardif, respecter « Calmer les gestes » et retirer les salutations synthétiques de l’accueil. Le test Échap puis Retour a révélé une fermeture asynchrone du dialogue, corrigée et revérifiée.

Après `npm run release`, `node scripts/release.mjs --check` confirme `educa-8d51a3ff80`. `node scripts/build-site.mjs "$OUT"` dans un dossier temporaire, comparaison des 844 fichiers du cache et de `sw.js` avec la source, réouverture sans réseau sur serveur Node local, trois allers-retours et contrôle à six largeurs de 320 à 1440 px. `git diff --check` réussi. Aucune publication.

Prochaine vérification sur appareil réel — essayer « Coucou », « Câlin », « On lit ? » avec le haut-parleur de la tablette et VoiceOver ou TalkBack. La vérification automatique ne couvre ni l’appréciation du timbre par un enfant, ni une validation artistique ou pédagogique.

## 13 décembre 2026 — Voix et bruitages de la démo chez Kaya

Cette version remplace la voix témoin de la première démo. Kaya s’exprime par des appels, des soupirs et des ronronnements créés avec Web Audio. Les phrases restent écrites. Seuls les choix de cartes et l’écoute demandée dans l’exercice déclenchent les enregistrements humains locaux de « moto », « lion », « ananas » et « lama ». Le réglage « Petits sons de Kaya » laisse la lecture disponible. Les retrouvailles et la réactivation du son ne lisent aucun mot.

Dans `docs/design/masterclass/kaya/`, modification de `kaya.js`, `renderer.js`, `room.css`, `index.html`, `portable.mjs`, `verifier.mjs` et `README.md`. Retrait du générateur `voix.mjs`. HTML autonome, vidéo et extrait audio actualisés hors dépôt. Aucun changement de la PWA ni publication.

Depuis le dossier de la démo, `node portable.mjs "$DEST"` puis `node verifier.mjs "$DEST"` sous Brave ont validé la source et le fichier autonome, les contrôles audio, le clavier et les replis sur six largeurs, sans requête distante observée. À la racine, `npm test` réussit les 161 tests et `node scripts/release.mjs --check` confirme 833 fichiers à jour.

Prochaine étape avant toute intégration éventuelle dans le jeu — écouter « Coucou », le câlin et la lecture d’une carte sur l’appareil cible pour juger le timbre et l’équilibre des volumes. L’essai avec un enfant reste à faire.

## 13 décembre 2026 — Démonstration interactive de Kaya, trois niveaux

Résultat local sur la référence `3e8ebbf` — [scène indépendante et mode d’emploi](../design/masterclass/kaya/README.md). Le niveau Vivant montre posture, respiration, oreilles, paupières, suivi de tête et profil. Attachant ajoute le câlin, le ronronnement, le papillon, la sieste et le réveil. Compagnon ajoute un choix de carte, le dernier style de jeu, les retrouvailles et un essai de discrimination. Seule la clé `demo-kaya:taniere:v1` est utilisée. Aucun changement de la PWA, du GLB, des gains ou des profils.

Fichiers dans `docs/design/masterclass/kaya/` — index.html, room.css, kaya.js, renderer.js, voix.mjs, portable.mjs, verifier.mjs et README.md. Renvoi depuis la revue de design. Le fichier privé Kaya.html est assemblé hors dépôt à partir des ressources locales et d’une voix témoin française. Le rendu utilise le GLB v3 et Three.js r180 existants. Les yeux peints suivent par orientation de la tête. L’amplitude de la voix intégrée commande la mâchoire, sans visèmes.

Vérifications — `npm test` 161/161, `npm run test:e2e -- --test-name-pattern='Kaya :|au clavier seul'` a exécuté toute la suite, 47/47, et `node scripts/release.mjs --check` confirme 833 fichiers à jour. Sous Brave, `node docs/design/masterclass/kaya/verifier.mjs "$DEST"` vérifie la source et le fichier autonome hors ligne. Six largeurs de 320 à 1440 px, clavier, changement d’ordre des mots, préférence rétablie après recharge, refus d’effacement, mouvements réduits, modèle absent et perte WebGL. Pendant la revue, correction des paupières restées fermées, du cadrage de profil, des annonces de préférence et de la fin des gestes en mode réduit.

Limites et prochaine action — l’écoute sur appareil cible, le lecteur d’écran et les essais avec enfant restent à faire. Conditions de redistribution du modèle et de la voix à examiner avant diffusion. Attendre le choix du porteur sur les réactions à garder avant toute intégration.

## 13 décembre 2026 — Étude de la tanière avec album, en attente de choix

Référence locale mise à jour en avance rapide de `4fc52e2` à `3e8ebbf` (HEAD GitHub vérifié). [Proposition et diagnostic](../design/masterclass/README.md), [comparateur](../design/masterclass/comparer.html), [maquette interactive](../design/masterclass/index.html), recherches, inventaire et système de design sous `docs/design/masterclass/`. Sept écrans, 27 captures du jeu et 21 de la proposition. Les fichiers de la maquette restent hors du build. Aucune modification du jeu, de ses gains ou de ses données.

Vérifications du 13 décembre avec Brave et les dépendances présentes. `npm test` réussit 161/161, `npm run test:e2e` 47/47 dont la leçon au clavier, `node scripts/release.mjs --check` confirme 833 fichiers à jour. `node docs/design/masterclass/verifier.mjs --captures` avec `CHROMIUM_PATH` défini vérifie 35 vues, les paires de couleurs et le parcours local. Les 21 paires du comparateur ont été ouvertes sous Brave. La revue a conduit à recentrer l’exercice sur la consonne, demander une première écoute, distinguer la copie visuelle sans son et isoler les réglages par profil fictif.

Limites de l’étude. Poses fixes de Kaya v3, exemple de fin de séance et suivi fictifs. Essais avec enfant, lecteur d’écran, qualité audio et appareils réels à faire. La commande interactive `/skills` et le contenu réservé d’olloland.fr n’étaient pas accessibles. Aucune installation ni publication.

Prochaine action exacte après décision du porteur — consigner son choix sur la porte et l’album, puis organiser le test d’observation du lot 0 s’il le retient. Attendre son accord avant toute intégration.

## 13 décembre 2026 — Lot complet d'illustrations (355 sur 355)

Résultat concret : le porteur a fourni le lot complet (`educa-taniere-355-images.zip`). Les 265 images du premier lot sont identiques octet pour octet ; s'ajoutent 86 mots et les 4 diplômes. Le jeu a maintenant 76 cartes illustrées (66 sons, 6 exploits, 4 diplômes), 263 mots sur 263 et 16 avatars. Contrôle sur planches : style homogène, compteurs de zéro à dix exacts, aucune lettre visible ; neige, lettre et page ont un fond crème (signalé par le lot).

Fichiers : `scripts/art/import-taniere.mjs` (diplômes), `js/data/card-art.js`, `js/data/pictures.js`, `assets/cards/diplome-*`, 86 `assets/mots/*.webp`, `js/ui/cards.js` (repli d'un diplôme : son dessin et 🎓 au lieu de l'étoile), `css/cards.css` (fond de la zone d'image #bb522a, mesuré sur les bords des illustrations, pour effacer les bandes latérales), `tests/e2e/cards.test.mjs` (3 vignettes illustrées au lieu de 2, le diplôme CE1-CE2 ayant désormais son image ; vérifie aussi son fichier). Poids des ressources : cartes 2,8 Mo, mots 3,0 Mo, avatars 0,13 Mo ; `sw.js` 833 fichiers.

Commandes exécutées le 13 décembre 2026 : `npm test` 161/161 ; `npm run test:e2e` 47/47 ; `npm run release` puis `node scripts/release.mjs --check` à jour. Captures de l'album et d'un diplôme ouvert vérifiées.

Défauts restants : « Options de Kaya » visible par l'enfant ; validation par un enfant réel non faite.

Prochaine action exacte : faire jouer un enfant sur téléphone et noter ce qu'il regarde et ce qu'il ignore.

## 9 décembre 2026 — Cadres de cartes aux couleurs de la tanière

Résultat concret : les familles de cartes (voyelles, sons longs, sons courts, sons complexes, règles, or) passent du néon sur fond nuit à des couleurs de terre — ardoise, mousse, brique, prune, ocre, or (`css/cards.css`, variables `--fam`, `--fam-deep`, `--edge`, `--edge-bright`). Les vignettes de l'album ont le fond de leur famille, un liseré plus clair et l'image recadrée (`object-fit: cover`) ; la grande carte garde l'illustration entière (`contain`, assertion du test des cartes conservée). Dos de carte, halo, fond des fenêtres (`.overlay`) et anneau de focus passent du violet au brun de la tanière. Les étiquettes longues d'une carte verrouillée (« lettres muettes », « b d p q »…) ne débordent plus de leur case (`.g.long`).

Commandes exécutées : `npm test` 161/161 ; `npm run test:e2e` 47/47 (un premier passage a échoué sur l'assertion `contain` de la grande carte : corrigé dans le CSS, pas dans le test) ; `npm run release` puis `node scripts/release.mjs --check` à jour. Captures téléphone et tablette de l'album et de deux cartes ouvertes vérifiées.

Défauts restants : 86 mots et 4 diplômes sans image ; « Options de Kaya » visible par l'enfant ; validation par un enfant réel non faite.

Prochaine action exacte : intégrer le reste du lot d'images dès réception (`node scripts/art/import-taniere.mjs <dossier>`).

## 9 décembre 2026 — Illustrations « Tanière » intégrées (265 sur 355)

Le porteur a fourni 265 images générées avec ChatGPT d'après `docs/design/images-a-generer.md` (archive `educa-taniere-265-images.zip`). Contrôlées sur planches : style homogène (pâte à modeler, mur terracotta), sujets conformes aux mots-repères, aucune lettre visible.

Résultat concret :
- **72 cartes illustrées** (66 sons, 6 exploits) dans `assets/cards/` : WebP 640 × 896 et 160 × 224 fournis, recadrés en 5:7. La moto et le premier livre sont remplacés par leur version tanière (même identifiant, version 2).
- **177 images de mots sur 263** dans `assets/mots/` et **16 avatars sur 16** dans `assets/avatars/`, réduits à 256 × 256 (WebP, transparence conservée).
- Nouveau composant `js/ui/pictures.js` (`wordPic`, `avatarPic`) : l'image prend la place de l'émoji (présentation du son, mot à écouter, mot à construire, réponses en images ; avatar de l'accueil, du choix, des profils et des réglages). Un mot sans image, ou un fichier qui ne se charge pas, garde son émoji. Les images sont décoratives ; les boutons gardent leur nom accessible (ajout du nom de l'animal et de `aria-pressed` dans les réglages).
- `AVATAR_NAMES` déplacé dans `js/core/schema.js` pour éviter un import circulaire entre l'accueil et l'espace des grands (toujours réexporté par `welcome.js`).
- Outil reproductible `scripts/art/import-taniere.mjs` : copie les cartes, réduit mots et avatars par le navigateur, régénère `js/data/card-art.js` et `js/data/pictures.js`. Provenance et liste des 90 images manquantes (86 mots, 4 diplômes) dans `docs/design/images-taniere/`.
- Hors ligne : les nouveaux dossiers sont sous `assets/`, déjà copié par `scripts/build-site.mjs` et précaché par `sw.js`. Poids ajouté ≈ 4,8 Mo (cartes 2,6 Mo, mots 2,1 Mo, avatars 0,13 Mo) ; `sw.js` liste 739 fichiers.

Commandes exécutées le 9 décembre 2026 : `npm test` 161/161 ; `CHROMIUM_PATH=Brave npm run test:e2e` 47/47 ; `npm run release` puis `node scripts/release.mjs --check` à jour. Captures téléphone et tablette de l'accueil, de l'album et de la présentation d'un son vérifiées.

Défauts restants : 86 mots et les 4 diplômes sans image ; les cadres de vignettes de l'album gardent les couleurs de thème (bleu nuit, vert sombre) qui jurent avec la tanière ; « Options de Kaya » visible par l'enfant ; validation par un enfant réel non faite.

Prochaine action exacte : quand le reste du lot arrive, relancer `node scripts/art/import-taniere.mjs <dossier>` puis `npm run release` ; ensuite accorder les cadres de cartes à la palette de la tanière.

## 9 décembre 2026 — La tanière appliquée au jeu, album, Élo retiré, tests muets

Choix du porteur : direction C (la tanière) avec l'album de B. Résultat concret :

- **Accueil en tanière** (`js/screens/hub.js`, `css/app.css`, `js/ui/icons.js`) : porte « Jouer » avec le son du jour sur un cube, fenêtre-album (dernière carte illustrée), étagère des sons appris (on les touche pour les entendre), sol avec Kaya et la bulle, tuiles du chemin, jeux et niveaux. Teintes par univers : jungle terracotta, océan bleu-vert, espace bleu nuit. Tablette paysage : porte sur toute la hauteur.
- **Album** (`js/screens/collection.js`, `js/ui/cards.js`, `css/cards.css`) : la carte à gagner en tête, cachée dans sa pochette, avec un bouton « Jouer » vers la leçon ; les pochettes vides montrent le son qui les remplira (nom accessible « Carte mystère, son u »).
- **Leçon** : sur le sol de la tanière, feuilles claires ; violet retiré de l'interface. Le texte secondaire d'une feuille (`.paper`) garde un gris foncé dans tous les mondes.
- **Élo retiré** à la demande du porteur : plus de badge « 305 Pion », d'échelle des pièces, de points ni de cérémonie en fin de séance, de cartes « titres d'échecs » (catalogue : 76 cartes au lieu de 83), ni de section Élo, de courbe ou de colonnes Force/Titre dans l'espace des grands. L'estimation interne (`js/core/elo.js`, `profile.elo`) est **conservée** : elle choisit les exercices et ouvre les niveaux des grands. Aucune donnée supprimée : d'anciennes cartes « titre » restent dans les profils mais ne s'affichent plus. Fichiers supprimés : `js/screens/ladder.js`, `js/ui/elo.js`.
- **Tests navigateur muets** : `--mute-audio` partout et `tests/e2e/quiet.mjs` met chaque énoncé de synthèse vocale à volume nul (la voix macOS ne passe pas par l'audio du navigateur). Les appels et événements restent réels.
- **Liste des images à générer** : `docs/design/images-a-generer.md` (356 images : 66 sons, 6 exploits, 4 diplômes, 16 avatars, 263 mots, une planche d'essai), avec le bloc de style à donner à ChatGPT. Aucune image générée dans ce lot.

Tests adaptés (pas d'assertion assouplie) : sélecteur du bilan `.results-title` au lieu de `.elo-panel` ; l'absence d'Élo est désormais vérifiée ; compteur 76 ; en-tête CSV sans Élo ; test Kaya hors écran rendu indépendant de la mise en page (place temporaire sous le contenu) ; « ▶ Jouer » devient « Jouer ». Les fonds unis de la tanière posent aussi `--bg1/--bg2` : l'audit de contraste mesure ainsi le vrai fond.

Commandes exécutées le 9 décembre 2026 :
- `npm test` : 161/161.
- `CHROMIUM_PATH=Brave npm run test:e2e` : 47/47 (une première passe a révélé une vraie panne de l'album après le retrait des titres, corrigée).
- `npm run release` puis `node scripts/release.mjs --check` : `sw.js` à jour, 404 fichiers (dont `js/ui/icons.js`).

Défauts restants : « Options de Kaya » reste visible par l'enfant sur l'accueil ; quelques violets hors interface (barres de `adult.js`, couleurs du traceur, thème de carte `theme-purple`) ; les illustrations actuelles (moto, livre) ne suivent pas encore la tanière ; mots et avatars restent des émojis tant que les images ne sont pas livrées et branchées. Validation par un enfant réel : non faite.

Prochaine action exacte : recevoir les images de `docs/design/images-a-generer.md` (commencer par la planche d'essai puis les cartes des sons), les convertir en WebP 640/160, les déclarer dans `js/data/card-art.js`, puis brancher avatars et images de mots.

## 8 décembre 2026 — Trois directions de design pour l'accueil (maquettes)

Demande du porteur : rien de générique ni « fait par IA », l'enfant doit avoir
envie de revenir. Références données : jeux cosy, cartes à collectionner, jeux
bac à sable ; à éviter : le style Duolingo.

- `PRODUCT.md` (racine) : public, personnalité, contre-références, 5 principes,
  accessibilité. Sert de base aux skills de design.
- `docs/design/propositions-accueil/` : maquettes HTML statiques (polices locales
  du jeu, vrais rendus de Kaya v3 et vraies cartes, sans emoji ni violet), chacune
  avec un accueil adapté téléphone/tablette et une vue leçon (`?vue=lecon`) :
  A `sentier.html` (pierres-sons dans la jungle), B `album.html` (carte du jour
  cachée à gagner, pochettes), C `taniere.html` (pièce de Kaya, cubes-lettres
  à écouter, porte vers la leçon). Planche comparative : `index.html` et
  `captures/planche.jpg`.
- Vérifié par captures Brave 390×844 et 1180×820 : aucune erreur console
  (hors favicon absent), aucun débordement horizontal détecté ; chevauchements et
  vides corrigés après une première passe.

Hors application : rien n'est servi aux enfants, pas de release nécessaire.
Constats sur l'accueil actuel (à traiter avec la direction retenue) : accent
violet, emojis comme icônes, cartes identiques, Kaya qui parle deux fois, badge
« Pion » incompréhensible, réglages adulte visibles par l'enfant.

Prochaine action exacte : le porteur choisit A, B ou C (ou un mélange) ; écrire
ensuite `DESIGN.md` pour la direction retenue puis l'appliquer à `index.html`,
`css/` et aux écrans de l'enfant, avec tests et release.

## 8 décembre 2026 — Kaya v3 : modèle IA retouché, gréé et animé

Demande du porteur : « Kaya est laid ». La v2 (volumes assemblés à la main) est
remplacée dans le jeu par `assets/kaya/kaya-production-v3.glb` ; la v2 est
archivée intacte (`docs/design/kaya-compagnon/production/v2/kaya-production-v2.glb`,
sha256 vérifié par test), hors du site et du précache.

- Génération : SAM 3D (Meta) via Higgsfield depuis la fiche, 1 crédit accordé.
  Brut conservé : `production/v3/kaya-sam3d-source.glb`.
- `scripts/kaya/build_v3.py` (Blender 4.5.9, rejouable) : pelage repassé de
  métallique (`metallic 1`, aurait été presque noir dans Three.js) à mat ;
  crête réduite en mèche ; queue enroulée à bout sombre ; paupières lisses
  `Eyelid L/R` avec `BlinkHalf`/`Blink` (une seule matière : sinon Three.js
  scinde l'objet et le test du repos ne trouve plus les paupières) ; 16 os,
  poids par régions ; 8 clips. 2 180 656 octets, 18 006 triangles.
- `js/ui/kaya-3d.js` : échelle corrigée par la profondeur du modèle (tête
  rapprochée par la perspective, oreilles coupées avant correction).
- Salut retouché : patte levée vers l'avant et l'extérieur, coussinet visible de
  face ; pointes sous le pied supprimées (zone de poids du pied élargie au sol).
- `scripts/kaya/validate_glb.py` : `--joints`, `--max-bytes`.
  `capture-runtime.mjs` : `KAYA_NO_VIDEO=1` (binaire ffmpeg de Playwright absent,
  téléchargement non fait).
- Tests : `kaya-asset.test.mjs` (v3 validé, archives v1/v2 par hash, aucune
  matière métallique, paupières présentes) ; e2e : 16 os.

Résultats exécutés : `npm test` **161/161** ; Brave `npm run test:e2e`
**47/47** (un premier passage avait échoué sur les paupières scindées, corrigé) ;
`npm run release` puis `--check` : **educa-d2e0674bec, 405 fichiers**, à jour.
Captures réelles : `docs/verification/2026-12-08/kaya-v3/runtime/` (aucune
erreur console, 7 clips joués). Doc : `production/v3/README.md`.

Limites : poids par régions sans retouche manuelle ; bouche peinte (la parole
bouge le menton) ; visage IA légèrement asymétrique ; licence d'usage SAM 3D et
conditions Higgsfield non relues ; validation visuelle par le porteur à faire.

Prochaine action exacte : propositions de design de l'accueil et du parcours
enfant (demande du porteur : rien de générique, donner envie de revenir).

## 8 décembre 2026 — lot 6 : grille des sons honnête et lisible sans couleur

Branche `claude/reprise-projet-e02082` partie de main `4fc52e2`. Incrément du
lot 6 issu de l’audit (A12 accessibilité des courbes, B01 grille fondée sur la
compétence précise). Aucune donnée persistée ni identifiant modifié.

**Défaut reproduit avant correction** : avec une seule observation orale
`pa:o` (boîte 5), l’ancienne grille affichait « o », « au » et « eau » comme
maîtrisés. Un son entendu était partagé par toutes ses graphies (13 phonèmes
concernés, ex. é/es/er/et/ez) et l’état ne se lisait que par la couleur.

- `js/core/report.js` : `soundGrid(cur, mem)` et `SOUND_STATES`. Étape lettre :
  seule la reconnaissance `snd:` de cette lettre compte. Règle ou mot : au moins
  **deux** mots de l’étape lus ou écrits (`rd:`/`bd:`). Contraste b/d/p/qu : les
  quatre lettres. Une écoute `pa:` seule donne au plus « données insuffisantes ».
- `js/screens/adult.js` + `css/app.css` : liste `ul/li`, symbole visible par
  état (✓ ◐ ↺ …, bord pointillé), libellé pour lecteur d’écran, décompte texte
  par état, légende expliquant la règle. Courbe d’Élo et barres de 14 jours
  doublées d’un résumé texte.
- Tests : 4 unitaires dans `tests/unit/report.test.mjs` ; 1 parcours
  navigateur dans `tests/e2e/a11y.test.mjs` (profil semé, axe WCAG 2.2 AA,
  libellés des cases, décomptes et résumés).

Résultats exécutés : `npm test` **160/160** ; nouveau parcours seul réussi ;
Brave `npm run test:e2e` **47/47**, aucun ignoré (46 + le nouveau). `npm run
release` puis `--check` : cache **educa-50cd7c02db, 405 fichiers**, à jour.
`git diff --check` propre ; diff relu (accord des décomptes corrigé).

Limite d’environnement : dans le sandbox de cette session, Brave ne démarre pas
et l’ouverture d’un port local est refusée (`EPERM`) ; les parcours navigateur
ont été exécutés hors sandbox. Blender n’est plus monté (`/Volumes/Blender`
absent) : l’affinage artistique de Kaya n’a pas été repris dans ce lot.

Prochaine action exacte : remonter Blender 4.5.9 portable (procédure dans
`docs/design/kaya-compagnon/production/MODEL-PIPELINE.md`, téléchargement à
autoriser) pour affiner les yeux ouverts de Kaya sur une nouvelle source v3 ;
sinon poursuivre le lot 6 sur B02 (historique lisible des décisions de
révision, « on revoit b/d : 3 confusions récentes »). Essais matériels et
validation pédagogique toujours non réalisés.

## 26 octobre 2026 — Kaya, itération artistique 2 intégrée

Code et preuves commités et poussés sur **main : `9fbf716`**. La CI de ce commit
a réussi (unités, cache, navigateur et workflow de publication existant) :
[exécution GitHub](https://github.com/DaVeinOUT/edugame/actions/runs/40260421391),
[preuve](../verification/2026-10-26/kaya-v2/ci.json).
La mise à jour documentaire suivante ne change aucune ressource jouée.
Seule main reste locale/distante et principale ; aucun push forcé.

**Deuxième lot implémenté et vérifié sur le main contenant PR3.** Retouche du
`.blend` v1 existant : regard plus ambré et moins saillant, contours moins noirs,
museau/menton/nez rapprochés, rosettes adoucies, pelage plus mat, paupières
reprises et fermeture avec fine ligne. Les huit animations et les 14 joints
restent présents ; sourire ajouté. Un saut de pose lors de transitions rapides
a été reproduit puis corrigé : fondu de 280 ms depuis les poids courants.
L’accueil regroupe les commandes dans « Options de Kaya », accessible au clavier
avec Échap et restitution du focus. La leçon garde son affichage compact.

- GLB v2 : **2 013 720 octets**, **39 216 triangles**, 21 478 sommets pondérés,
  deux images embarquées, aucune URI distante. SHA `042dc1f4…79b4aa0c`.
- V1 conservée intacte : GLB déplacé sous `docs/design/kaya-compagnon/production/`
  près de sa source. Source, sauvegarde et preuves restent hors du site/précache.
- Source v2 éditable et textures empaquetées ; `build.sh` exporte la source
  éditée. Réexport et retouche v1→v2 dans un dossier isolé exécutés avec Blender
  4.5.9 : géométrie, comptes et SHA identiques lors de ces essais, sans modifier
  les sources livrées. [Procédure](../design/kaya-compagnon/production/v2/README.md).
- `npm test` : **156/156** ; Brave `npm run test:e2e` : **46/46**, aucun ignoré.
  Relance ciblée Kaya après renforcement des assertions de paupières également
  réussie **6/6**, documentée dans le journal dédié. Cache **educa-20de197a2b,
  405 fichiers**, à jour.
- Assemblage et contrôles hors ligne Chromium 155/SwiftShader et WebKit desktop
  27.2/Apple GPU : vrai GLB au bon SHA, réponse persistée, deux cartes et
  35 fichiers de sons, Range206 ; aucune erreur JS/console.
- Huit comparaisons réelles face/trois quarts mobile/desktop : mêmes lumière,
  caméra, pose idle, Box3 et échelle ; hash de chaque réponse GLB vérifié.
  Vidéo de sept réactions et douze échantillons de transitions, actions réelles
  et démonstrations techniques distinguées. Revue indépendante code/source/images.

[Avant/après dans le jeu](../verification/2026-10-26/kaya-v2/comparison/index.html),
[vidéo](../verification/2026-10-26/kaya-v2/runtime/animations-parcours.webm),
[validation détaillée](../verification/2026-10-26/kaya-v2/VALIDATION.md).

**Qualité artistique finale encore ouverte.** Amélioration visible mais mesurée ;
yeux ouverts encore graphiques, pelage stylisé et posture assise différente de
la fiche quadrupède. Le prototype fonctionnel et cette itération ne constituent
pas une finition finale acceptée. Aucun essai physique téléphone/tablette,
mesure d’énergie, validation VoiceOver/TalkBack ou écoute humaine des phonèmes
n’a été réalisé dans ce lot.

Prochaine action exacte : comparer les captures v2 à la fiche, affiner les yeux
ouverts et décider le travail de silhouette/rig ; conserver une nouvelle source
avant retouche. Effectuer les essais matériels listés dans la validation avec
un iPhone, un Android et la tablette cible. Les 81 autres illustrations et la
validation pédagogique restent hors des résultats acquis de ce lot.

## 26 octobre 2026 — consonnes humaines intégrées et vérifiées

PR3 a été intégrée à la base main `81db985` dans un worktree distinct, sans
écraser le travail Kaya mené en parallèle. Ses 24 MP3, le manifeste et leur
provenance sont conservés. Les protections de voix locale, d’annulation,
de lecture réelle et de sauvegarde restent présentes ; le synthétiseur de
phonèmes local est conservé comme secours. Deux défauts d’interruption ont
été reproduits puis corrigés. Les mots proposés et la consigne partagent
maintenant la même séquence annulable.

Résultat intégré réellement exécuté : **154/154 unités**, **45/45 navigateur
Brave**, aucun ignoré ; cache **educa-22be3a4534, 405 fichiers**, à jour.
Assemblage, décodage des 35 fichiers hors ligne, Range audio, MP3 absent et
arrêt de la bouche vérifiés. [Preuves et limites](../verification/2026-10-26/pr3/INTEGRATION.md).
Ces résultats remplacent les anciens 97/21 pour cette intégration. L’écoute
humaine des phonèmes sur matériel physique reste à faire.

La tête vérifiée `c3ca381` a été poussée normalement, puis **PR3 fusionnée via
GitHub** dans main : `1f15f7e`. Son état fusionné et l’ascendance de la tête ont
été relus. La branche distante `fix/consonnes-voix-humaine`, le worktree propre
et sa branche locale ont été supprimés sans force ; `fetch --prune` effectué.
Seule main reste locale/distante et principale. [Détail](BRANCHES.md).

L’itération artistique 2 de Kaya a ensuite été intégrée et vérifiée : voir le
dernier lot ci-dessus. L’état du 25 octobre ci-dessous est historique.

## Dernier état vérifié — 25 octobre 2026

Les changements applicatifs sont commités et poussés sur **main** :

- `1fb925f` : fiabilité locale, compagnon 3D initial et deux cartes.
- `07557e2` et `7b7ca8d` : preuves, reprise et nettoyage des branches.
- `ded9863` : traçabilité des aides et aménagements.
- `1307ee5` : nouveau GLB riggé, source Blender, présence agrandie, contrôles et intégration.

Aucune modification étrangère identifiée lors des revues du diff. Aucun reset ni
push forcé. main reste la branche principale et `origin/HEAD` pointe vers elle.
La CI applicative de `1307ee5` a réussi : unités, cache, navigateur et publication du workflow existant. Le commit de preuves suivant ne change pas les ressources jouées. Les résultats locaux finaux ci-dessous sont également acquis.

## Branches et pull requests

`preview/v11` a été supprimée après preuve d’ascendance : aucun commit propre,
histoire intégralement accessible depuis main. `fix/consonnes-voix-humaine` et sa
PR3 ouverte sont conservées : commit `bd7f278` non intégré, 24 MP3 humains et
changements audio utiles. Vérification isolée de cette branche : **97/97 unités**,
**21/21 navigateur**, release à jour. Pas de merge aveugle avec les protections
audio récentes de main. PR1/PR2 fusionnées ; leurs branches étaient déjà absentes.
`fetch --prune` et vérification des références effectués, sans autre branche
locale à supprimer. [Rapport complet](BRANCHES.md).

## Kaya : prototype, candidat artistique, livraison finale

- **Prototype fonctionnel conservé** : historique dans [PROTOTYPE.md](../design/kaya-compagnon/PROTOTYPE.md) et les commits. Il ne constitue pas le modèle de production.
- **Candidat artistique v1 intégré** : nouveau maillage anatomique continu, cavités d’yeux, visage/proportions, atlas de rosettes, pattes potelées et queue arrondie. GLB local de **1 869 788 octets**, **42 652 triangles**, 23 518 sommets pondérés, un skin et **14 joints**. Huit clips : idle, greeting, attentive, speaking, helping, encouraging, celebrating, resting ; morphs de paupières et bouche. Ce n’est pas un simple export des primitives du prototype.
- **Source et fabrication** : [fiche quatre vues et prompt](../design/kaya-compagnon/production/CHARACTER-SHEET.md), `.blend` éditable, atlas et [pipeline reproductible](../design/kaya-compagnon/production/MODEL-PIPELINE.md). Blender officiel portable 4.5.9, hash du binaire vérifié ; aucune installation système ni dépendance distante dans le jeu. Reproduction propre validée géométriquement et export de la source éditée vérifié sans écraser le `.blend`. L’export n’est pas garanti identique bit à bit.
- **Présence réelle** : accueil agrandi, salut facultatif au clic/clavier, repos/réveil ; leçon compacte dans sa zone réservée. AnimationMixer et fondus, parole approximative liée au début/fin audio réels. Masquage, pause hors écran/arrière-plan, mouvements réduits et secours SVG immédiat. Chargement annulé si masqué ou démonté ; textures, squelettes et ressources GPU libérés.
- **Qualité artistique finale ouverte** : le rendu reste volontairement lisse et graphique, avec des contours d’yeux à affiner. Il ne prétend pas égaler la finition/fourrure de la fiche. Les validations artistiques et matérielles restent distinctes des contrôles techniques.

Le GLB figé porte le SHA-256
`b4e379ed9e170c21ce68818f1b720bfa2c6b467a860f4154bfd1632eca198ed9`.
Une déformation de patte au salut a été reproduite puis corrigée dans les poids
et l’anatomie ; les preuves ont été refaites ensuite.

[Accueil](../verification/2026-10-25/kaya-production/accueil.png),
[exercice compact](../verification/2026-10-25/kaya-production/exercice.png),
[vidéo](../verification/2026-10-25/kaya-production/animations-parcours.webm).
La chronologie distingue les actions réelles des déclenchements techniques de
clips ; aucune preuve de démonstration n’est présentée comme un apprentissage.

## Lot 6 : aides et observations livré

Journal local des **128 dernières réponses documentées** : réécoute, option
ou texte audio demandé, lecteur d’écran déclaré, aide explicite, guidage de
construction. Le panneau adulte et le CSV montrent le périmètre et l’historique
non détaillé. Les anciens résultats ne sont pas reclassés comme autonomes.
Une demande audio ne prouve pas qu’un son a été entendu. Import/fusion par ID
d’événement, limites et anciens profils vérifiés. Scores, SRS, Élo, étoiles,
cartes et conditions de gain restent inchangés. [Contrat](SUPPORT-OBSERVATIONS.md).

Les lots de fiabilité précédents restent présents : journal des sauvegardes,
verrou entre onglets, reprise/export après panne, voix strictement locale,
compteur actif idempotent, effacement IndexedDB, badges de profils et création
sous PIN. Les cartes `son-m` et `r_first` restent illustrées (286 918 octets), avec
diplômes, textes HTML et secours.

## Validation finale réellement exécutée

- `npm test` : **149/149**, aucun ignoré.
- Brave `npm run test:e2e` : **41/41**, aucun ignoré.
- WebKit desktop headless **27.2** : GLB puis réponse de leçon, aucune erreur JS ; ce n’est pas un essai Safari/iPhone physique.
- `npm run release` puis `node scripts/release.mjs --check` : **educa-4c87e707ca**, **381 fichiers**, à jour.
- `scripts/build-site.mjs` : modèle, chargeur et licence inclus ; docs/source Blender/tests/outils exclus. GLB et carte ouverts après coupure réseau sur le site assemblé. Dossier final reconstruit et fichiers vérifiés identiques.
- Revue indépendante ciblée et `git diff --check` réussis. Poids/fondus en réduction, annulation pendant chargement, vrais pixels, vrais mouvements d’os et poses des paupières vérifiés.
- Un passage intermédiaire était à 40/41 : focus repris après Maj+Tab par un autofocus tardif. Défaut corrigé par un focus modal synchrone ; assertion conservée et étendue à deux frames, puis suite entière relancée.

[Preuves finales détaillées](../verification/2026-10-25/kaya-production/VALIDATION.md).
Les passes précédentes de 137/35 puis 145/39 restent archivées ; les 97/19-sur-20
de l’audit initial sur `fd23ac1` sont historiques, pas les résultats présents.
Moteur et chargeur locaux : 870 319 octets. GLB et cartes précachés entièrement ;
le chargement différé ne réduit pas le téléchargement d’installation.

## Prochaine action exacte et limites

1. Comparer le candidat à la fiche et affiner le regard, les transitions du museau et le traitement des rosettes/fourrure stylisée, en conservant les budgets et une nouvelle version de source avant retouche. `scripts/kaya/export_blend.py` exporte une source retouchée sans la régénérer.
2. Essayer iPhone/Android/tablette physiques : cadence, énergie, vraie mise en arrière-plan, lecteur d’écran et confort tactile. Aucun de ces résultats matériels n’est inventé ; le matériel n’est pas disponible dans cette session.
3. Étendre les observations/contenus et les 81 illustrations restantes après validation des prototypes. La revue des aides n’est ni une validation professionnelle ni une preuve d’efficacité pédagogique.

À la reprise : lire cet état et PLAN, vérifier Git et le cache avant changement.
Le prototype technique, l’itération artistique 1 et la livraison finale restent
explicitement distincts ; le lot 6 global n’est pas déclaré terminé.
