# Design System : EDUCA — « La Tanière » avec l'album

Direction retenue par le porteur le 8 décembre 2026 : la tanière de Kaya (direction C),
avec l'album de cartes (direction B) comme fenêtre sur le mur. Maquettes de référence :
`docs/design/propositions-accueil/taniere.html` et `album.html`. Contexte produit :
`PRODUCT.md`.

## 1. Atmosphère

Une petite pièce chaude, le soir, où l'enfant retrouve Kaya. Pas un menu : un lieu.
L'enfant le remplit au fil des sons appris (cubes-lettres sur l'étagère, cartes dans
l'album) et repart à l'aventure par la porte ouverte. Le jeu cosy plutôt que l'appli
scolaire : on revient parce que la pièce a changé, pas parce qu'un compteur menace.

- Densité 3 sur 10 : une action principale par écran, de l'air autour.
- Variance 6 sur 10 : composition de pièce asymétrique (fenêtre, porte, étagère, sol).
- Mouvement 4 sur 10 : de petites boucles qui ont du sens (le cube du jour qui sautille,
  Kaya qui respire) ; aucun mouvement ne porte d'information à lui seul.

## 2. Couleurs et rôles

Valeurs en hexadécimal dans le code (navigateurs anciens pris en charge), référence
OKLCH entre parenthèses. Une seule couleur d'accent : l'ambre de la porte.

- **Mur terracotta** `#aa5734` (0.55 0.12 42) : fond de la tanière. Texte blanc dessus : 5,1:1.
- **Mur clair** `#c7734a` : encadrements (fenêtre).
- **Sol** `#743b29` et **plinthe** `#5e2d20` : bande basse, boutons secondaires posés au sol.
- **Nuit de la porte** `#33160c` : l'embrasure, d'où vient la lumière.
- **Bois** `#795033` : étagère, cadre de porte.
- **Cube** `#f8ece0` / **encre de cube** `#3b1d13` (13:1) : cubes-lettres et réponses.
- **Ambre** `#f5ae39`, ombre `#c66c00` : accent unique (porte, son du jour, bouton
  d'écoute). Texte foncé dessus : 8,4:1.
- **Brique** `#9e4421`, foncé `#772d15` : remplace l'ancien violet pour les liens, les
  repères de progression et les boutons pleins (texte blanc : 6,4:1).
- **Page** `#fcf5f2` / **encre** `#321b13` : surfaces de lecture (feuille de leçon).
- **Mousse** `#579766` : le coussin de Kaya, seule note verte de la pièce.

Interdits : violet ou bleu néon, dégradé décoratif en fond de page, noir pur, texte gris
sur fond coloré (utiliser une teinte plus sombre de la même famille).

## 3. Typographie

- **Interface** : Nunito 800–900 (déjà servie localement). Hiérarchie par la graisse et la
  taille, jamais en capitales espacées.
- **Lecture** : Andika (ou OpenDyslexic / Nunito selon les réglages de l'enfant), avec
  l'espacement réglable existant. Toute lettre ou mot à lire est en police de lecture.
- Corps minimum 1 rem ; consignes de Kaya 1,05–1,15 rem ; lettres à lire très grandes.

## 4. Composants

- **Porte** (bouton principal, `.btn-play`) : arche à sommet arrondi, nuit à l'intérieur,
  lueur ambre au sol, cube du son du jour qui sautille, « Jouer » puis le son. Enfoncement
  de 4 px au toucher.
- **Fenêtre-album** (`.tile` « Mes cartes ») : arche plus petite qui montre la dernière
  carte illustrée gagnée ; le compteur reste en texte lisible sous l'arche.
- **Étagère** : cubes-lettres des sons appris, à toucher pour les entendre ; une place en
  pointillés attend le son du jour. Défile horizontalement quand elle est pleine.
- **Sol** : Kaya (3D ou repli) sur un coussin de mousse, sa bulle à côté. Kaya parle une
  seule fois par écran (bulle ou sous-titre, pas les deux contenus différents).
- **Boutons secondaires** : posés sur le sol (fond plinthe, texte clair), icônes SVG au
  trait, pas d'emoji pour l'interface.
- **Album** : la carte du jour est cachée et floutée dans sa pochette, « Carte à gagner »,
  avec le même bouton Jouer ; les pochettes vides montrent le son qui les remplira.
- **Feuille de leçon** : page claire, bord arrondi 16 px, ombre pleine de 6 px (pas de
  halo flou). Réponses en cubes clairs, au moins 96 px de haut.
- Rayons : 12–16 px pour les surfaces, pilule pour les boutons, arche pour porte et
  fenêtre. Jamais bordure et grande ombre floue ensemble.

## 5. Mise en page

- Téléphone d'abord : en haut le nom, puis fenêtre et porte côte à côte, l'étagère, le
  sol avec Kaya, les boutons au sol. Tout tient sans défiler sur 390 × 844, place des
  sous-titres comprise.
- Tablette et ordinateur : la colonne s'élargit (porte haute à droite, fenêtre et étagère
  à gauche, Kaya au sol au centre).
- Cibles tactiles d'au moins 56 px. Aucun débordement horizontal (sauf l'étagère, qui
  défile volontairement).

## 6. Mouvement

- Courbes de sortie douces (`cubic-bezier(.22,1,.36,1)`), pas de rebond élastique.
- Boucles : cube du jour (petit saut toutes les 3 s), anneau de lumière de la porte.
- « Moins d'animations » et `prefers-reduced-motion` coupent toutes les boucles.

## 7. Interdits

- Classement, score ou titre affiché à l'enfant (l'ancien Élo aux pièces d'échecs a été retiré
  le 9 décembre 2026 ; l'estimation de niveau reste interne, pour choisir les exercices).
- Images hors de la palette de la tanière : la consigne complète est dans
  `docs/design/images-a-generer.md`.
- Emoji dans l'interface de l'enfant (ils restent comme images de mots tant que les
  illustrations ne les remplacent pas).
- Violet IA, néon, texte en dégradé, glassmorphisme, rangées de tuiles identiques.
- Coffre, roue, récompense aléatoire, compte à rebours, perte si l'enfant s'absente.
- Classement entre enfants, punition, rouge qui gronde.
- Bulle et sous-titre qui disent deux choses différentes en même temps.
