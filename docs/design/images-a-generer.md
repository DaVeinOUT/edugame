# Images à générer pour EDUCA — direction « Tanière »

Liste complète à donner à ChatGPT (génération d'images). Elle remplace les illustrations actuelles (moto réaliste, livre dans la jungle) qui ne collent pas à la tanière, et les émojis des leçons.

Rien de tout ça ne tourne pendant le jeu : les images sont générées une fois, puis rangées dans le dépôt et servies localement (`assets/`). Après réception, il faudra les convertir (WebP 640 px + vignette 160 px) et les brancher dans `js/data/card-art.js` ; pour les mots et les avatars, le code doit encore être adapté (aujourd'hui ce sont des émojis).

## Mode d'emploi avec ChatGPT

1. Colle d'abord le **bloc de style** ci-dessous, une seule fois par conversation, et demande : « Confirme que tu as compris, ne génère rien encore ».
2. Envoie ensuite les images **une par une** (ou 4 maximum par message pour les vignettes de mots), en recopiant la ligne « Sujet ».
3. Fais d'abord le **lot 0 (planche d'essai)**. Si le style te plaît, garde cette image et renvoie-la à ChatGPT en disant « même style exactement » au début de chaque nouvelle conversation.
4. Nomme chaque fichier exactement comme indiqué (`son-a.png`, `mot-chat.png`…) : c'est ce nom qui permet de les brancher sans erreur.

## Bloc de style (à coller en premier)

```text
Tu vas illustrer EDUCA, un jeu de lecture pour enfants de 5 à 8 ans. Toutes les images doivent avoir EXACTEMENT le même style :

- Rendu : illustration 3D stylisée façon « jouet en pâte à modeler / figurine en résine peinte », formes rondes et simples, matière mate et douce, petits défauts de modelage visibles. Pas de photoréalisme, pas de rendu brillant ou plastique, pas de dessin au trait, pas d'aquarelle.
- Lumière : chaude et douce, comme une lampe dans une petite maison en terre le soir. Ombres courtes et douces.
- Palette (obligatoire, rien de fluo, pas de violet ni de bleu électrique) : terracotta #AA5734, terracotta clair #C7734A, brun sol #743B29, brun nuit #33160C, bois #795033, crème #F8ECE0, ocre doré #F5AE39, ambre #C66C00, vert mousse #579766. Les autres couleurs (ciel, eau, fruits) doivent rester désaturées et chaudes.
- Composition : UN seul sujet, gros, centré, entièrement visible, lisible même affiché à 120 pixels de large. Fond simple : un mur de terre terracotta uni avec une légère texture, ou une couleur unie. Pas de décor chargé, pas de jungle dense.
- Le personnage récurrent Kaya : un bébé jaguar doré aux rosettes sombres, grosses oreilles rondes, grands yeux ambrés, museau court, air doux et curieux. Toujours le même design. Il n'apparaît que lorsque c'est demandé.
- Interdits absolus : aucune lettre, aucun chiffre, aucun mot, aucun logo, aucune signature, aucun cadre de carte, aucune bordure, aucun filigrane. Pas de visage effrayant, pas d'arme, pas de sang.
```

## Formats

| Lot | Format demandé à ChatGPT | Fond |
|---|---|---|
| Cartes (sons, exploits, diplômes) | portrait 1024 × 1536 ; le sujet tient dans le carré central (la carte est recadrée en 5:7) | mur terracotta uni |
| Avatars | carré 1024 × 1024, tête et épaules | couleur unie crème #F8ECE0 |
| Mots des leçons | carré 1024 × 1024 | fond transparent (sinon crème #F8ECE0 uni) |

## Lot 0 — planche d'essai (à faire en premier)

- **planche-essai.png** — carré 1024 × 1024. Sujet : une planche de 4 objets côte à côte dans le style décrit, sur fond crème : une pomme, une moto, un chat, une maison. Sert à valider le style avant de lancer le reste.

## Lot 1 — les 66 cartes des sons (priorité haute)

Chaque carte montre **le mot-repère** du son (celui que Kaya dit dans la leçon). La lettre est ajoutée par le jeu, jamais dans l'image.


### Premiers sons

- **son-a.png** — son « a ». Sujet : 🍍 « ananas », seul, bien reconnaissable.
- **son-i.png** — son « i ». Sujet : 🏝️ « île », seul, bien reconnaissable.
- **son-l.png** — son « l ». Sujet : 🦁 « lion », seul, bien reconnaissable.
- **son-o.png** — son « o ». Sujet : 🦴 « os », seul, bien reconnaissable.
- **son-r.png** — son « r ». Sujet : 🤖 « robot », seul, bien reconnaissable.
- **son-u.png** — son « u ». Sujet : 🏭 « usine », seul, bien reconnaissable.
- **son-m.png** — son « m ». Sujet : 🏍️ « moto », seul, bien reconnaissable.
- **son-e.png** — son « e ». Sujet : 🦊 « renard », seul, bien reconnaissable.
- **son-s.png** — son « s ». Sujet : ☀️ « soleil », seul, bien reconnaissable.
- **son-e-aigu.png** — son « é ». Sujet : 🐘 « éléphant », seul, bien reconnaissable.

### Les sons doux

- **son-ou.png** — son « ou ». Sujet : 🐻 « ours », seul, bien reconnaissable.
- **son-muettes.png** — son « lettres muettes ». Sujet : 🛏️ « lit », seul, bien reconnaissable.
- **son-f.png** — son « f ». Sujet : 🚀 « fusée », seul, bien reconnaissable.
- **son-ch.png** — son « ch ». Sujet : 🐱 « chat », seul, bien reconnaissable.
- **son-v.png** — son « v ». Sujet : 🚲 « vélo », seul, bien reconnaissable.
- **son-n.png** — son « n ». Sujet : ☁️ « nuage », seul, bien reconnaissable.
- **son-un.png** — son « un ». Sujet : 1️⃣ « un », seul, bien reconnaissable.
- **son-j.png** — son « j ». Sujet : 🧃 « jus », seul, bien reconnaissable.

### Les petits bruits

- **son-p.png** — son « p ». Sujet : 🍎 « pomme », seul, bien reconnaissable.
- **son-t.png** — son « t ». Sujet : 🐢 « tortue », seul, bien reconnaissable.
- **son-c.png** — son « c ». Sujet : 🦆 « canard », seul, bien reconnaissable.
- **son-oi.png** — son « oi ». Sujet : 🤴 « roi », seul, bien reconnaissable.
- **son-d.png** — son « d ». Sujet : 🦕 « dinosaure », seul, bien reconnaissable.
- **son-e-grave.png** — son « è ». Sujet : 🐐 « chèvre », seul, bien reconnaissable.
- **son-g.png** — son « g ». Sujet : 🎂 « gâteau », seul, bien reconnaissable.
- **son-b.png** — son « b ». Sujet : 🎈 « ballon », seul, bien reconnaissable.
- **son-on.png** — son « on ». Sujet : 🐑 « mouton », seul, bien reconnaissable.
- **son-es.png** — son « es ». Sujet : trois petits objets posés côte à côte sur une étagère (une balle, une plume, un bouton), pour « les / des / mes ».
- **son-qu.png** — son « qu ». Sujet : 4️⃣ « quatre », seul, bien reconnaissable.
- **son-bdpq.png** — son « b d p q ». Sujet : quatre petites figurines de Kaya dans quatre poses miroir (assis tourné à gauche, à droite, la tête en bas…), sans aucune lettre.
- **son-est.png** — son « est ». Sujet : un chat roux assis bien en vue sur un tapis, comme dans « le chat est là ».

### Les sons à plusieurs lettres

- **son-an.png** — son « an ». Sujet : 🐼 « panda », seul, bien reconnaissable.
- **son-en.png** — son « en ». Sujet : 🦷 « dent », seul, bien reconnaissable.
- **son-au.png** — son « au ». Sujet : 🟡 « jaune », seul, bien reconnaissable.
- **son-k.png** — son « k ». Sujet : 🐨 « koala », seul, bien reconnaissable.
- **son-ai.png** — son « ai ». Sujet : 🥛 « lait », seul, bien reconnaissable.
- **son-in.png** — son « in ». Sujet : 🐰 « lapin », seul, bien reconnaissable.
- **son-ain.png** — son « ain ». Sujet : 🍞 « pain », seul, bien reconnaissable.
- **son-z.png** — son « z ». Sujet : 🦓 « zèbre », seul, bien reconnaissable.
- **son-oin.png** — son « oin ». Sujet : ✊ « poing », seul, bien reconnaissable.
- **son-ui.png** — son « ui ». Sujet : 🌧️ « pluie », seul, bien reconnaissable.
- **son-doubles.png** — son « ll tt mm ». Sujet : 🍎 « pomme », seul, bien reconnaissable.
- **son-e-e-grave.png** — son « e = è ». Sujet : 🌊 « mer », seul, bien reconnaissable.
- **son-eu.png** — son « eu ». Sujet : 🔥 « feu », seul, bien reconnaissable.

### Les sons rusés

- **son-am.png** — son « am em ». Sujet : 🥁 « tambour », seul, bien reconnaissable.
- **son-om.png** — son « om ». Sujet : 🎺 « trompette », seul, bien reconnaissable.
- **son-im.png** — son « im ». Sujet : un timbre-poste dentelé avec une feuille dorée dessinée dessus (« timbre »), sans écriture.
- **son-c-s.png** — son « ce ci ç ». Sujet : 🍋 « citron », seul, bien reconnaissable.
- **son-er.png** — son « er ». Sujet : 🧺 « panier », seul, bien reconnaissable.
- **son-g-j.png** — son « ge gi ». Sujet : 🦒 « girafe », seul, bien reconnaissable.
- **son-eau.png** — son « eau ». Sujet : ⛵ « bateau », seul, bien reconnaissable.
- **son-s-z.png** — son « s = z ». Sujet : 🏠 « maison », seul, bien reconnaissable.
- **son-et.png** — son « et ». Sujet : un papa et une maman ours qui se tiennent la patte (« papa et maman »).
- **son-ien.png** — son « ien ». Sujet : 🐶 « chien », seul, bien reconnaissable.
- **son-ent.png** — son « -ent ». Sujet : deux petits renards qui dansent ensemble (« ils dansent »).
- **son-x.png** — son « x ». Sujet : 🚕 « taxi », seul, bien reconnaissable.
- **son-gn.png** — son « gn ». Sujet : ⛰️ « montagne », seul, bien reconnaissable.
- **son-ez.png** — son « ez ». Sujet : 👃 « nez », seul, bien reconnaissable.
- **son-ill.png** — son « ill ». Sujet : 🐝 « abeille », seul, bien reconnaissable.
- **son-oeu.png** — son « œu ». Sujet : ❤️ « cœur », seul, bien reconnaissable.
- **son-ti.png** — son « ti ». Sujet : une petite fiole ronde de potion ambrée qui fait des bulles (« potion »).
- **son-ph.png** — son « ph ». Sujet : 🐬 « dauphin », seul, bien reconnaissable.
- **son-y.png** — son « y ». Sujet : 🖊️ « stylo », seul, bien reconnaissable.
- **son-ay.png** — son « ay oy ». Sujet : ✏️ « crayon », seul, bien reconnaissable.
- **son-h.png** — son « h ». Sujet : 🦉 « hibou », seul, bien reconnaissable.
- **son-w.png** — son « w ». Sujet : 🥝 « kiwi », seul, bien reconnaissable.

## Lot 2 — les 6 cartes « exploits »

Ces cartes célèbrent un effort. Kaya y apparaît.

- **exploit-r-first.png** — « Première leçon ». Sujet : Kaya, assis sur un coussin de mousse dans sa tanière, ouvre un grand livre ; une lumière dorée douce sort des pages et éclaire son visage émerveillé. Pages sans aucune écriture.
- **exploit-r-streak.png** — « 5 d'affilée ». Sujet : Cinq pierres plates posées en ligne qui montent comme un petit escalier, chacune avec une petite flamme dorée au-dessus ; Kaya saute joyeusement sur la dernière.
- **exploit-e-regular.png** — « Régulier ». Sujet : Trois soleils levants dessinés sur trois feuilles de bananier accrochées au mur de la tanière, Kaya qui arrive le matin avec un petit sac.
- **exploit-e-perfect.png** — « Sans faute ». Sujet : Un bouclier rond en bois sculpté avec une grande feuille dorée au centre, posé contre le mur ; Kaya fier à côté, poitrine bombée.
- **exploit-e-persist.png** — « Persévérant ». Sujet : Kaya qui grimpe une grosse racine d'arbre, une patte tendue vers le haut, l'air concentré mais souriant ; une petite fleur l'attend au sommet.
- **exploit-l-educa.png** — « Lecteur EDUCA ». Sujet : Kaya debout tenant une torche dorée allumée au-dessus de la tête, devant une étagère pleine de livres dans la tanière ; ambiance de fête calme.

## Lot 3 — les 4 diplômes des niveaux des grands

Même composition pour les quatre, seul l'objet central change de couleur dominante.

- **diplome-n3.png** — « Diplôme CE1-CE2 — Lire et comprendre ». Sujet : un rouleau de parchemin crème noué d'un ruban vert mousse, sur une étagère en bois de la tanière, Kaya qui le regarde fièrement.
- **diplome-n4.png** — « Diplôme CM1-CM2 — Explorer la phrase ». Sujet : un rouleau de parchemin noué d'un ruban ocre doré, sur une étagère en bois de la tanière, Kaya qui le regarde fièrement.
- **diplome-n5.png** — « Diplôme 6e-5e — Accorder et conjuguer ». Sujet : un rouleau de parchemin noué d'un ruban terracotta, posé sur un petit coussin, sur une étagère en bois de la tanière, Kaya qui le regarde fièrement.
- **diplome-n6.png** — « Diplôme 4e-3e — Maîtriser la langue ». Sujet : un rouleau de parchemin noué d'un ruban brun nuit avec une petite médaille dorée, sur une étagère en bois de la tanière, Kaya qui le regarde fièrement.

## Lot 4 — les 16 avatars des enfants

Portraits d'animaux bébés, tête et épaules, regard vers l'enfant, même style que Kaya mais ce ne sont pas des jaguars.

- **avatar-tigre.png** — 🐯 le tigre.
- **avatar-renard.png** — 🦊 le renard.
- **avatar-panda.png** — 🐼 le panda.
- **avatar-koala.png** — 🐨 le koala.
- **avatar-grenouille.png** — 🐸 la grenouille.
- **avatar-lion.png** — 🦁 le lion.
- **avatar-singe.png** — 🐵 le singe.
- **avatar-lapin.png** — 🐰 le lapin.
- **avatar-ours.png** — 🐻 l'ours.
- **avatar-chien.png** — 🐶 le chien.
- **avatar-chat.png** — 🐱 le chat.
- **avatar-licorne.png** — 🦄 la licorne.
- **avatar-tortue.png** — 🐢 la tortue.
- **avatar-dauphin.png** — 🐬 le dauphin.
- **avatar-hibou.png** — 🦉 le hibou.
- **avatar-pieuvre.png** — 🐙 la pieuvre.

## Lot 5 — les 263 images de mots des leçons

Aujourd'hui ce sont des émojis (affichés à côté) ; chaque mot devient une vignette. Un objet ou un animal seul, sans scène. Pour gagner du temps, tu peux demander 4 mots par message, puis récupérer chaque image séparément.

- **mot-chat.png** — « chat » (actuellement 🐱)
- **mot-chien.png** — « chien » (actuellement 🐶)
- **mot-lapin.png** — « lapin » (actuellement 🐰)
- **mot-lion.png** — « lion » (actuellement 🦁)
- **mot-loup.png** — « loup » (actuellement 🐺)
- **mot-ours.png** — « ours » (actuellement 🐻)
- **mot-rat.png** — « rat » (actuellement 🐀)
- **mot-souris.png** — « souris » (actuellement 🐭)
- **mot-vache.png** — « vache » (actuellement 🐄)
- **mot-cheval.png** — « cheval » (actuellement 🐴)
- **mot-mouton.png** — « mouton » (actuellement 🐑)
- **mot-cochon.png** — « cochon » (actuellement 🐷)
- **mot-poule.png** — « poule » (actuellement 🐔)
- **mot-coq.png** — « coq » (actuellement 🐓)
- **mot-canard.png** — « canard » (actuellement 🦆)
- **mot-poisson.png** — « poisson » (actuellement 🐟)
- **mot-baleine.png** — « baleine » (actuellement 🐋)
- **mot-requin.png** — « requin » (actuellement 🦈)
- **mot-dauphin.png** — « dauphin » (actuellement 🐬)
- **mot-crabe.png** — « crabe » (actuellement 🦀)
- **mot-tortue.png** — « tortue » (actuellement 🐢)
- **mot-lezard.png** — « lézard » (actuellement 🦎)
- **mot-serpent.png** — « serpent » (actuellement 🐍)
- **mot-zebre.png** — « zèbre » (actuellement 🦓)
- **mot-girafe.png** — « girafe » (actuellement 🦒)
- **mot-elephant.png** — « éléphant » (actuellement 🐘)
- **mot-singe.png** — « singe » (actuellement 🐒)
- **mot-gorille.png** — « gorille » (actuellement 🦍)
- **mot-koala.png** — « koala » (actuellement 🐨)
- **mot-panda.png** — « panda » (actuellement 🐼)
- **mot-tigre.png** — « tigre » (actuellement 🐯)
- **mot-renard.png** — « renard » (actuellement 🦊)
- **mot-hibou.png** — « hibou » (actuellement 🦉)
- **mot-herisson.png** — « hérisson » (actuellement 🦔)
- **mot-hamster.png** — « hamster » (actuellement 🐹)
- **mot-chameau.png** — « chameau » (actuellement 🐫)
- **mot-chevre.png** — « chèvre » (actuellement 🐐)
- **mot-cygne.png** — « cygne » (actuellement 🦢)
- **mot-abeille.png** — « abeille » (actuellement 🐝)
- **mot-papillon.png** — « papillon » (actuellement 🦋)
- **mot-escargot.png** — « escargot » (actuellement 🐌)
- **mot-grenouille.png** — « grenouille » (actuellement 🐸)
- **mot-oiseau.png** — « oiseau » (actuellement 🐦)
- **mot-pingouin.png** — « pingouin » (actuellement 🐧)
- **mot-kangourou.png** — « kangourou » (actuellement 🦘)
- **mot-crocodile.png** — « crocodile » (actuellement 🐊)
- **mot-poussin.png** — « poussin » (actuellement 🐤)
- **mot-lama.png** — « lama » (actuellement 🦙)
- **mot-fourmi.png** — « fourmi » (actuellement 🐜)
- **mot-araignee.png** — « araignée » (actuellement 🕷️)
- **mot-poulpe.png** — « poulpe » (actuellement 🐙)
- **mot-ecureuil.png** — « écureuil » (actuellement 🐿️)
- **mot-hippopotame.png** — « hippopotame » (actuellement 🦛)
- **mot-rhinoceros.png** — « rhinocéros » (actuellement 🦏)
- **mot-loutre.png** — « loutre » (actuellement 🦦)
- **mot-moustique.png** — « moustique » (actuellement 🦟)
- **mot-dinosaure.png** — « dinosaure » (actuellement 🦕)
- **mot-dragon.png** — « dragon » (actuellement 🐉)
- **mot-ananas.png** — « ananas » (actuellement 🍍)
- **mot-pomme.png** — « pomme » (actuellement 🍎)
- **mot-poire.png** — « poire » (actuellement 🍐)
- **mot-banane.png** — « banane » (actuellement 🍌)
- **mot-citron.png** — « citron » (actuellement 🍋)
- **mot-orange.png** — « orange » (actuellement 🍊)
- **mot-fraise.png** — « fraise » (actuellement 🍓)
- **mot-cerise.png** — « cerise » (actuellement 🍒)
- **mot-raisin.png** — « raisin » (actuellement 🍇)
- **mot-melon.png** — « melon » (actuellement 🍈)
- **mot-pasteque.png** — « pastèque » (actuellement 🍉)
- **mot-peche.png** — « pêche » (actuellement 🍑)
- **mot-kiwi.png** — « kiwi » (actuellement 🥝)
- **mot-carotte.png** — « carotte » (actuellement 🥕)
- **mot-tomate.png** — « tomate » (actuellement 🍅)
- **mot-patate.png** — « patate » (actuellement 🥔)
- **mot-pain.png** — « pain » (actuellement 🍞)
- **mot-fromage.png** — « fromage » (actuellement 🧀)
- **mot-lait.png** — « lait » (actuellement 🥛)
- **mot-oeuf.png** — « œuf » (actuellement 🥚)
- **mot-riz.png** — « riz » (actuellement 🍚)
- **mot-sel.png** — « sel » (actuellement 🧂)
- **mot-miel.png** — « miel » (actuellement 🍯)
- **mot-gateau.png** — « gâteau » (actuellement 🎂)
- **mot-bonbon.png** — « bonbon » (actuellement 🍬)
- **mot-chocolat.png** — « chocolat » (actuellement 🍫)
- **mot-cafe.png** — « café » (actuellement ☕)
- **mot-frite.png** — « frite » (actuellement 🍟)
- **mot-crepe.png** — « crêpe » (actuellement 🥞)
- **mot-salade.png** — « salade » (actuellement 🥗)
- **mot-soupe.png** — « soupe » (actuellement 🍲)
- **mot-jus.png** — « jus » (actuellement 🧃)
- **mot-eau.png** — « eau » (actuellement 💧)
- **mot-chou.png** — « chou » (actuellement 🥬)
- **mot-brocoli.png** — « brocoli » (actuellement 🥦)
- **mot-piment.png** — « piment » (actuellement 🌶️)
- **mot-coco.png** — « coco » (actuellement 🥥)
- **mot-avocat.png** — « avocat » (actuellement 🥑)
- **mot-champignon.png** — « champignon » (actuellement 🍄)
- **mot-biberon.png** — « biberon » (actuellement 🍼)
- **mot-mais.png** — « maïs » (actuellement 🌽)
- **mot-glacon.png** — « glaçon » (actuellement 🧊)
- **mot-glace.png** — « glace » (actuellement 🍦)
- **mot-beurre.png** — « beurre » (actuellement 🧈)
- **mot-coquillage.png** — « coquillage » (actuellement 🐚)
- **mot-ballon.png** — « ballon » (actuellement 🎈)
- **mot-moto.png** — « moto » (actuellement 🏍️)
- **mot-velo.png** — « vélo » (actuellement 🚲)
- **mot-bus.png** — « bus » (actuellement 🚌)
- **mot-train.png** — « train » (actuellement 🚂)
- **mot-avion.png** — « avion » (actuellement ✈️)
- **mot-bateau.png** — « bateau » (actuellement ⛵)
- **mot-fusee.png** — « fusée » (actuellement 🚀)
- **mot-voiture.png** — « voiture » (actuellement 🚗)
- **mot-camion.png** — « camion » (actuellement 🚚)
- **mot-taxi.png** — « taxi » (actuellement 🚕)
- **mot-robot.png** — « robot » (actuellement 🤖)
- **mot-maison.png** — « maison » (actuellement 🏠)
- **mot-ecole.png** — « école » (actuellement 🏫)
- **mot-chateau.png** — « château » (actuellement 🏰)
- **mot-tente.png** — « tente » (actuellement ⛺)
- **mot-lune.png** — « lune » (actuellement 🌙)
- **mot-soleil.png** — « soleil » (actuellement ☀️)
- **mot-etoile.png** — « étoile » (actuellement ⭐)
- **mot-nuage.png** — « nuage » (actuellement ☁️)
- **mot-neige.png** — « neige » (actuellement ❄️)
- **mot-feu.png** — « feu » (actuellement 🔥)
- **mot-mer.png** — « mer » (actuellement 🌊)
- **mot-ile.png** — « île » (actuellement 🏝️)
- **mot-foret.png** — « forêt » (actuellement 🌲🌳🌲)
- **mot-sapin.png** — « sapin » (actuellement 🎄)
- **mot-montagne.png** — « montagne » (actuellement ⛰️)
- **mot-volcan.png** — « volcan » (actuellement 🌋)
- **mot-fleur.png** — « fleur » (actuellement 🌸)
- **mot-rose.png** — « rose » (actuellement 🌹)
- **mot-tulipe.png** — « tulipe » (actuellement 🌷)
- **mot-cactus.png** — « cactus » (actuellement 🌵)
- **mot-feuille.png** — « feuille » (actuellement 🍁)
- **mot-arbre.png** — « arbre » (actuellement 🌳)
- **mot-plage.png** — « plage » (actuellement 🏖️)
- **mot-usine.png** — « usine » (actuellement 🏭)
- **mot-tournesol.png** — « tournesol » (actuellement 🌻)
- **mot-lit.png** — « lit » (actuellement 🛏️)
- **mot-porte.png** — « porte » (actuellement 🚪)
- **mot-chaise.png** — « chaise » (actuellement 🪑)
- **mot-cle.png** — « clé » (actuellement 🔑)
- **mot-livre.png** — « livre » (actuellement 📖)
- **mot-cahier.png** — « cahier » (actuellement 📓)
- **mot-stylo.png** — « stylo » (actuellement 🖊️)
- **mot-crayon.png** — « crayon » (actuellement ✏️)
- **mot-ciseaux.png** — « ciseaux » (actuellement ✂️)
- **mot-regle.png** — « règle » (actuellement 📏)
- **mot-sac.png** — « sac » (actuellement 🎒)
- **mot-valise.png** — « valise » (actuellement 🧳)
- **mot-parapluie.png** — « parapluie » (actuellement ☂️)
- **mot-chapeau.png** — « chapeau » (actuellement 👒)
- **mot-couronne.png** — « couronne » (actuellement 👑)
- **mot-bague.png** — « bague » (actuellement 💍)
- **mot-lunettes.png** — « lunettes » (actuellement 👓)
- **mot-robe.png** — « robe » (actuellement 👗)
- **mot-chaussure.png** — « chaussure » (actuellement 👞)
- **mot-chaussette.png** — « chaussette » (actuellement 🧦)
- **mot-cadeau.png** — « cadeau » (actuellement 🎁)
- **mot-bougie.png** — « bougie » (actuellement 🕯️)
- **mot-guitare.png** — « guitare » (actuellement 🎸)
- **mot-tambour.png** — « tambour » (actuellement 🥁)
- **mot-piano.png** — « piano » (actuellement 🎹)
- **mot-violon.png** — « violon » (actuellement 🎻)
- **mot-trompette.png** — « trompette » (actuellement 🎺)
- **mot-saxophone.png** — « saxophone » (actuellement 🎷)
- **mot-musique.png** — « musique » (actuellement 🎵)
- **mot-photo.png** — « photo » (actuellement 📷)
- **mot-telephone.png** — « téléphone » (actuellement 📱)
- **mot-helicoptere.png** — « hélicoptère » (actuellement 🚁)
- **mot-marteau.png** — « marteau » (actuellement 🔨)
- **mot-vis.png** — « vis » (actuellement 🔩)
- **mot-loupe.png** — « loupe » (actuellement 🔍)
- **mot-boite.png** — « boîte » (actuellement 📦)
- **mot-pile.png** — « pile » (actuellement 🔋)
- **mot-lettre.png** — « lettre » (actuellement ✉️)
- **mot-page.png** — « page » (actuellement 📄)
- **mot-panier.png** — « panier » (actuellement 🧺)
- **mot-savon.png** — « savon » (actuellement 🧼)
- **mot-balai.png** — « balai » (actuellement 🧹)
- **mot-eponge.png** — « éponge » (actuellement 🧽)
- **mot-cloche.png** — « cloche » (actuellement 🔔)
- **mot-drapeau.png** — « drapeau » (actuellement 🚩)
- **mot-couteau.png** — « couteau » (actuellement 🔪)
- **mot-fourchette.png** — « fourchette » (actuellement 🍴)
- **mot-bol.png** — « bol » (actuellement 🥣)
- **mot-trottinette.png** — « trottinette » (actuellement 🛴)
- **mot-patin.png** — « patin » (actuellement ⛸️)
- **mot-ski.png** — « ski » (actuellement 🎿)
- **mot-yoyo.png** — « yoyo » (actuellement 🪀)
- **mot-de.png** — « dé » (actuellement 🎲)
- **mot-nounours.png** — « nounours » (actuellement 🧸)
- **mot-fil.png** — « fil » (actuellement 🧵)
- **mot-sofa.png** — « sofa » (actuellement 🛋️)
- **mot-jeu.png** — « jeu » (actuellement 🎮)
- **mot-judo.png** — « judo » (actuellement 🥋)
- **mot-boxe.png** — « boxe » (actuellement 🥊)
- **mot-fete.png** — « fête » (actuellement 🎉)
- **mot-cirque.png** — « cirque » (actuellement 🎪)
- **mot-medaille.png** — « médaille » (actuellement 🏅)
- **mot-coupe.png** — « coupe » (actuellement 🏆)
- **mot-danse.png** — « danse » (actuellement 💃)
- **mot-radio.png** — « radio » (actuellement 📻)
- **mot-tele.png** — « télé » (actuellement 📺)
- **mot-epee.png** — « épée » (actuellement 🗡️)
- **mot-hopital.png** — « hôpital » (actuellement 🏥)
- **mot-route.png** — « route » (actuellement 🛣️)
- **mot-mur.png** — « mur » (actuellement 🧱)
- **mot-bebe.png** — « bébé » (actuellement 👶)
- **mot-maman.png** — « maman » (actuellement 👩)
- **mot-papa.png** — « papa » (actuellement 👨)
- **mot-papi.png** — « papi » (actuellement 👴)
- **mot-mamie.png** — « mamie » (actuellement 👵)
- **mot-roi.png** — « roi » (actuellement 🤴)
- **mot-reine.png** — « reine » (actuellement 👸)
- **mot-fee.png** — « fée » (actuellement 🧚)
- **mot-fille.png** — « fille » (actuellement 👧)
- **mot-garcon.png** — « garçon » (actuellement 👦)
- **mot-enfant.png** — « enfant » (actuellement 🧒)
- **mot-pirate.png** — « pirate » (actuellement 🏴‍☠️)
- **mot-police.png** — « police » (actuellement 👮)
- **mot-clown.png** — « clown » (actuellement 🤡)
- **mot-fantome.png** — « fantôme » (actuellement 👻)
- **mot-sorciere.png** — « sorcière » (actuellement 🧙‍♀️)
- **mot-main.png** — « main » (actuellement ✋)
- **mot-nez.png** — « nez » (actuellement 👃)
- **mot-bouche.png** — « bouche » (actuellement 👄)
- **mot-pied.png** — « pied » (actuellement 🦶)
- **mot-dent.png** — « dent » (actuellement 🦷)
- **mot-coeur.png** — « cœur » (actuellement ❤️)
- **mot-jambe.png** — « jambe » (actuellement 🦵)
- **mot-bras.png** — « bras » (actuellement 💪)
- **mot-os.png** — « os » (actuellement 🦴)
- **mot-rire.png** — « rire » (actuellement 😂)
- **mot-dodo.png** — « dodo » (actuellement 😴)
- **mot-bisou.png** — « bisou » (actuellement 😘)
- **mot-calin.png** — « câlin » (actuellement 🤗)
- **mot-fache.png** — « fâché » (actuellement 😠)
- **mot-poing.png** — « poing » (actuellement ✊)
- **mot-groin.png** — « groin » (actuellement 🐽)
- **mot-pluie.png** — « pluie » (actuellement 🌧️)
- **mot-nuit.png** — « nuit » (actuellement 🌃)
- **mot-cuillere.png** — « cuillère » (actuellement 🥄)
- **mot-pompier.png** — « pompier » (actuellement 👨‍🚒)
- **mot-zero.png** — « zéro » (actuellement 0️⃣)
- **mot-un.png** — « un » (actuellement 1️⃣)
- **mot-deux.png** — « deux » (actuellement 2️⃣)
- **mot-trois.png** — « trois » (actuellement 3️⃣)
- **mot-quatre.png** — « quatre » (actuellement 4️⃣)
- **mot-cinq.png** — « cinq » (actuellement 5️⃣)
- **mot-six.png** — « six » (actuellement 6️⃣)
- **mot-sept.png** — « sept » (actuellement 7️⃣)
- **mot-huit.png** — « huit » (actuellement 8️⃣)
- **mot-neuf.png** — « neuf » (actuellement 9️⃣)
- **mot-dix.png** — « dix » (actuellement 🔟)
- **mot-bleu.png** — « bleu » (actuellement 🔵)
- **mot-rouge.png** — « rouge » (actuellement 🔴)
- **mot-vert.png** — « vert » (actuellement 🟢)
- **mot-jaune.png** — « jaune » (actuellement 🟡)
- **mot-noir.png** — « noir » (actuellement ⚫)
- **mot-blanc.png** — « blanc » (actuellement ⚪)

## Ordre conseillé

1. Lot 0, valider le style.
2. Lot 1 (cartes des sons) : c'est ce que l'enfant collectionne et voit sur la porte et dans l'album.
3. Lot 2 et 4 (exploits, avatars).
4. Lot 5 (mots), par paquets de 20.
5. Lot 3 (diplômes) : seuls les plus grands les voient.

Total : 356 images.
