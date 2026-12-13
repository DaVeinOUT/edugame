# Message à transmettre à Codex : proposition de design « master class »

> **Déjà réalisé.** Codex avait mené cette étude le même jour, avant ce message :
> voir [docs/design/masterclass/](../design/masterclass/README.md) et le commit
> `bf36a04`. Ce texte est conservé pour mémoire et pour une future étude.

Rédigé le 13 décembre 2026, après le commit `3e8ebbf` poussé sur `main`
(355 illustrations Tanière intégrées, 161 tests unitaires et 47 parcours
navigateur réussis).

Ce message remplace [CONTINUER.md](CONTINUER.md) pour cette mission. La
différence : ici Codex **cherche, propose et montre**, puis attend le choix de
Dave avant de modifier le jeu.

Les noms de skills, plugins et serveurs MCP cités plus bas ont été relevés le
13 décembre 2026 dans `~/.agents/skills`, `~/.codex/plugins/cache` et
`~/.codex/config.toml`. Ce sont des pistes : Codex doit vérifier lui-même ce qui
se charge réellement dans sa session.

## Texte à copier

```text
Tu reprends EDUCA, une application locale (PWA) qui apprend à lire en français aux enfants de 5 à 8 ans, avec Kaya, un bébé jaguar compagnon en 3D. Ta mission n'est pas de coder tout de suite : je veux une proposition de design de niveau master class, appuyée sur de vraies recherches et sur tout ce que tes outils savent faire. Tu me la présentes, je choisis, et seulement ensuite on implémente.

━━ 1. Comprendre le projet (lecture obligatoire) ━━
Lis AGENTS.md, docs/README.md, docs/workflow/PLAN.md, puis les quatre premières entrées de docs/workflow/PROGRESS.md (8 au 13 décembre 2026). Lis aussi :
- docs/design/propositions-accueil/ (les trois directions ; j'ai choisi « C, la tanière, avec l'album »),
- docs/design/kaya-compagnon/README.md,
- docs/design/images-taniere/README.md (355 illustrations déjà intégrées),
- .agents/skills/educa-delivery/SKILL.md et educa-kaya-3d/SKILL.md.
Lance le jeu en local et parcours-le comme un enfant : accueil, choix du profil, leçon, réussite, album, carte ouverte, espace adulte. Fais des captures sur téléphone (375 px), tablette (768 px) et ordinateur. C'est ton état des lieux.

━━ 2. Faire l'inventaire de tes propres outils ━━
Avant de proposer quoi que ce soit, recense ce que tu as réellement à disposition dans cette session, et note-le dans le livrable (tableau : nom, ce qu'il fait, utile ou non pour EDUCA, et pourquoi) :
- les skills : ~/.agents/skills, .agents/skills du dépôt, et ce que la commande /skills affiche ;
- les plugins : ~/.codex/plugins/cache et la section [plugins] de ~/.codex/config.toml ;
- les serveurs MCP : section [mcp_servers] de ~/.codex/config.toml ;
- tes capacités natives : navigateur, génération d'images, sous-agents, visualisation.
Pistes relevées sur cette machine, à vérifier (ne les tiens pas pour acquises) : impeccable, stitch-design-taste, ui-ux-pro-max, design-taste-frontend, high-end-visual-design, emil-design-eng, redesign-existing-projects, web-design-guidelines, frontend-design, design-an-interface, character-design-sheet, gsap, animejs, lottie, css-animations, three, gpt-image-2, brainstorming, find-skills ; les plugins design, figma, icons8, frontend-design et ui-ux-pro-max ; les serveurs chrome-devtools (captures, Lighthouse, accessibilité), rea (analyse de pages) et forge-mcp (images et modèles 3D).
Si tu trouves via find-skills un skill qui manque et qui serait vraiment utile, propose-le-moi avec la raison : n'installe rien sans mon accord.

━━ 3. Rechercher ━━
Fais de vraies recherches, avec les sources notées (lien et date de consultation) :
a) Design pour enfants de 5 à 8 ans qui ne lisent pas encore bien : taille des cibles tactiles, navigation sans texte, rôle de la voix, couleurs et contraste, motricité fine, durée d'attention.
b) Apprentissage de la lecture au CP et au CE1 : méthode syllabique, correspondance graphème-phonème, ce que disent les repères officiels de l'Éducation nationale et la recherche sur l'entraînement court et répété.
c) Motivation saine : ce qui donne envie de revenir sans culpabiliser (pas de série perdue, pas de classement, pas de punition), collection, rituel, compagnon.
d) Compagnons animés : ce qui rend un personnage vivant à l'écran (regard, respiration, attente, réaction) sans gêner la lecture.
e) Accessibilité : WCAG 2.2, réduction des mouvements, lecteur d'écran, dyslexie (police, espacement).
f) Ce que font bien les applications de lecture reconnues. Analyse-les pour t'en inspirer. Ne copie jamais leurs noms, personnages, images, sons ou code. Cela vaut aussi pour olloland.fr, déjà analysé dans ce projet.
Utilise des sous-agents en parallèle pour ces recherches si ta session le permet (trois au maximum), puis croise leurs résultats toi-même.

━━ 4. La proposition master class ━━
Crée le dossier docs/design/masterclass/ avec :
1. README.md : le diagnostic de l'existant (forces, défauts, captures à l'appui), les principes de design tirés des recherches, puis la proposition.
2. La proposition part de la tanière et de l'album que j'ai choisis : tu la pousses au plus haut niveau, tu ne repars pas de zéro. Tu peux ajouter une ou deux variantes contrastées si tu as une vraie raison, et tu dis laquelle tu recommandes.
3. Pour chaque écran clé (accueil, choix du profil, leçon, moment de réussite, album, carte ouverte, espace adulte), une maquette HTML/CSS qui fonctionne en local et réutilise les vraies images de assets/. Pas d'images inventées présentées comme finales, pas de dessin SVG bricolé.
4. Le système de design : couleurs (avec les contrastes vérifiés), typographie, espacements, formes, mouvements avec leur variante en réduction des mouvements, sons et voix.
5. Kaya : comment il vit dans chaque écran (où il se place, ce qu'il fait, quand il se tait), sans jamais cacher l'exercice ni donner la réponse.
6. La boucle qui donne envie de revenir : ce que l'enfant retrouve à chaque visite et ce qu'il découvre, et pourquoi c'est sain.
7. Une feuille de route par lots, chacun avec un résultat visible, son coût estimé, ses risques et la façon de le vérifier.
8. Le tableau d'inventaire de tes outils, et lequel tu utiliseras à quelle étape.
9. Les sources de tes recherches.
Rédige-le de façon à ce que je comprenne pourquoi chaque choix est fait : c'est une master class, j'apprends en la lisant. Utilise le français simple, sans jargon non expliqué.

━━ 5. Règles à respecter ━━
- Ne modifie pas le jeu (js/, css/, assets/, sw.js) pendant cette mission. Tu écris seulement dans docs/design/masterclass/ et tu ajoutes une entrée à docs/workflow/PROGRESS.md.
- Aucun commit vers main, aucun push, aucune installation ni téléchargement sans mon accord. Aucun crédit payant (génération d'images ou de 3D) sans me donner le coût avant.
- Le jeu reste local, sans compte, et l'enfant garde ses données sur son appareil. Aucune génération à distance pendant le jeu.
- Pas de classement entre enfants, pas de sanction, pas de perte si l'enfant s'en va. Élo a été retiré de tout ce que voient l'enfant et l'adulte : ne le réintroduis pas.
- Les identifiants des profils, cartes et contenus ne changent pas.
- Défauts connus à traiter dans ta proposition : le bouton « Options de Kaya » est visible par l'enfant ; les images des mots « neige », « lettre » et « page » ont un fond crème au lieu d'un fond transparent ; aucun essai avec un vrai enfant n'a encore été fait.
- Ne présente pas une maquette comme une fonctionnalité livrée, ni une hypothèse comme un résultat de recherche. Si un outil ne marche pas, dis-le précisément et continue avec le reste.

━━ 6. Quand tu as fini ━━
Montre-moi les captures des maquettes, résume en dix lignes ta recommandation et ce qu'elle change pour l'enfant, puis arrête-toi et demande-moi quelle direction et quels lots je valide. Ici, c'est normal de t'arrêter : c'est moi qui choisis.
```
