# La tanière · matières, gestes et voix

[Proposition](README.md) · [Fondements](recherches.md) · [Styles du prototype](taniere.css)

## La pièce

Trois objets portent l’expérience. Le cube est une lettre qu’on fait sonner. La porte désigne le prochain jeu. Le livre garde la trace des rencontres. La même illustration passe de la couverture à la pochette puis à la carte entière. À chaque changement de taille, la lettre reste du texte natif.

- **Téléphone** — profil à gauche, adulte à droite. Livre à gauche et porte à droite. Quatre derniers cubes au-dessus de la plinthe. Tapis et bulle au sol. À 320 px, empiler les choix si nécessaire. Défilement vertical permis.
- **Tablette portrait** — resserrer la pièce autour de l’enfant, limiter le mur utile à 550 px. L’album passe de trois à quatre colonnes. Une couverture ne doit pas devenir plus grande que la porte.
- **Paysage dès 850 px** — étagère sous l’album à gauche, Kaya au centre, porte haute à droite. Limiter la scène à 1 060 px et la feuille d’exercice à 680 px. La grande carte et ses écoutes se placent côte à côte.
- **Quand la pièce se remplit** — conserver les quatre dernières étapes accessibles sur l’étagère et prévoir un accès à toutes les autres dans le chemin. Les étapes parcourues ne certifient pas un apprentissage. Au premier lancement, remplacer les cubes absents par une étagère courte avec le livre ouvert du dépôt et une seule invitation. Aucune grille vide.
- **Univers** — cette étude montre la jungle. Pour l’océan et l’espace, garder positions, contrastes et ambre fonctionnel. Refaire les mesures sur chaque fond avant livraison.

## Palette vérifiée

Rapport de luminances sRGB calculé par [verifier.mjs](verifier.mjs), arrondi à deux décimales. Toutes ces paires opaques passent le seuil de 4,5 pour 1 du texte courant. Le texte utile reste sur un aplat ou sur la partie sombre du mur. Ni les ombres ni le dessin d’une illustration ne garantissent un contraste.

| Avant-plan | Fond | Rapport | Emploi |
|---|---|---:|---|
| Encre #371C14 | Papier #FFF6E3 | 14,60 | Consigne, cube et lettre de carte |
| Encre #371C14 | Ambre #FFBF48 | 9,56 | Jouer et écoute principale |
| Papier #FFF6E3 | Bois #622F20 | 10,04 | Actions secondaires et leçon |
| Papier #FFF6E3 | Terre #974327 | 6,21 | Titres de l’album |
| Papier #FFF6E3 | Mousse #26584C | 7,57 | Espace adulte, texte inversé |
| Papier #FFF6E3 | Nuit #482115 | 13,00 | Carte ouverte |
| Encre #371C14 | Blanc #FFFFFF | 15,69 | Lettres des réponses |
| Mousse #26584C | Blanc #FFFFFF | 8,13 | Contours des réponses |
| Encre #371C14 | Sable #F4DFBB | 12,04 | Pochette à venir |
| Encre #371C14 | Lin #F3E5C9 | 12,60 | Suggestion à l’adulte |

L’ambre attire l’œil vers une action. Les fonds colorés de carte conservent une lettre sur crème. Pour les 76 cartes, reprendre les couleurs de famille de [cards.css](../../../css/cards.css) et garder leur libellé. La démo montre deux variantes de cadre. En cas d’image indisponible, réserver l’espace, garder lettre, mot et écoute. Les images « neige », « lettre » et « page » ont déjà un fond crème, les montrer sur papier, loin du mur.

## Texte, formes et états

| Rôle | Spécification |
|---|---|
| Lettres et mots décodés | Andika 700 locale, choix de 1,65 à 3,8 rem selon largeur, cube de 2 à 2,8 rem, hauteur de ligne 1,15. Prévoir davantage de hauteur pour les accents et les graphèmes longs |
| Commandes et titres | Nunito 800–900 locale, commandes dès 1 rem, titres de 1,4 à 2,1 rem. Une courte proposition par bulle. Les informations adultes restent en 600, interligne 1,5 |
| Aménagements | Conserver les préférences existantes dont OpenDyslexic. Ici seul l’écartement de l’exercice à +0,10 em est simulé par profil. Conserver les groupes « ou », « ch » lors de la segmentation |
| Espaces | Base 4 px. Marges de 16 px au téléphone, séparations de 10 à 16 px entre cibles, 24 à 44 px entre groupes. Tenir compte des encoches. Au zoom, permettre la croissance en hauteur et le retour à la ligne |
| Formes | L’arche pour passer, la couverture à tranche cousue pour retrouver, le cube presque carré pour écouter. Feuille 20 px, vignette 10 px, réponses 16 px. Taille active minimale 56 × 56 px, réponses hautes de 110 px |
| Interaction | Enfoncement de 3 px en 120 ms, ombre de tranche, double contour de focus blanc et encre. La variante sans mouvement conserve le focus et le changement de texte. Un appui sans relâchement ne valide rien |
| Réponse | Aucun rouge ni secousse. « Essaie encore. Tu peux réécouter. » Les syllabes se détachent dans les deux mots. Si la consigne est inaccessible, changer de tâche et signaler la modalité |
| Gain | Une pose de 360 ms, 14 px au maximum, sans boucle. Carte et retour disponibles immédiatement. En mouvement réduit, image finale dès l’ouverture |

## Kaya

La maquette montre des **poses fixes existantes de Kaya v3** issues de [la proposition précédente](../propositions-accueil/img/). Les spécifications animées suivantes s’adressent à l’intégration future. Le jeu actuel dispose de [son GLB](../../../assets/kaya/kaya-production-v3.glb) de 2 180 656 octets, huit clips relevés dans le fichier, et de son [rendu 3D local](../../../js/ui/kaya-3d.js). Ne pas créer de moteur supplémentaire.

| Situation | Place et réaction proposées | Voix, silence et limite |
|---|---|---|
| Accueil | Entier sur le coussin. Un salut de patte à l’arrivée, puis poids sur les pattes, respiration de faible amplitude | Une fois à l’ouverture pour ce profil. « On joue ? » Retour direct au calme en revenant d’une carte. Toucher la bulle joue le son |
| Profils | À côté de la consigne, hors des cibles. Regarde droit devant | « Touche ton animal. » Aucun nom prononcé en boucle, aucun enfant favorisé |
| Leçon | En haut à droite dans 56 px réservés. Au début, regard vers le centre de la consigne, puis pose neutre. L’aide le fait lever les oreilles sans pivoter | « Écoute. Touche le mot. » Attendre. Aucun son à l’hésitation. Aucune réaction au passage d’un doigt. Après erreur, laisser la place à l’explication |
| Réussite | À côté de la couverture. Une brève montée sur les pattes, puis détente | « Tu as trouvé lama ! » seulement si l’événement le confirme. Si le détail manque, « On a joué avec le son m. » Le départ coupe tout |
| Album | Sous le livre dans une zone séparée. Posture de lecture | Première visite seulement, « Touche une carte. » Aucune annonce des cartes manquantes |
| Carte ouverte | Hors champ. Aucune superposition à la carte ou au bouton | Seule la demande de l’enfant déclenche le phonème ou le mot-repère |
| Adultes | Hors champ, rendu démonté | Silence, aucune donnée d’enfant lue automatiquement |

**Contrat d’intégration.** L’événement prime sur la pose. Masquage, destruction ou changement d’écran annulent toute animation et toute voix en attente. L’audio réel pilote `speaking`, avec bouche approximative. Fin, erreur ou annulation ramènent à `attentive` en question, `idle` ailleurs. `greeting`, `helping`, `encouraging`, `celebrating` et `resting` sont des réactions bornées. Si l’enfant attend, laisser retomber les oreilles et cligner une fois. Le repos ne réclame jamais sa présence. Éviter les boucles continues pendant le déchiffrage.

Suivre la préférence système ou le réglage plus calme du profil. En réduction de mouvement, conserver la pose finale et arrêter la boucle. En cas de modèle absent ou perte WebGL, utiliser le repli local prévu. Sous-titre, répétition et aide restent utilisables Kaya masqué. Rendu décoratif hors du parcours clavier. Vérifier la libération de la scène, le plafonnement de densité de pixels et l’arrêt en arrière-plan avec le [cahier des charges](../kaya-compagnon/README.md).

## Partition sonore

Une voix locale à la fois. Sur un même écran, la bulle tient lieu de transcription. Réserver son espace dans le flux et ne pas créer un second bandeau qui recouvre le bas. Distinguer une répétition demandée, un aménagement déjà activé et une aide qui transforme la tâche. Aucune synthèse distante, aucun micro nécessaire. Autoriser une pause sans délai imposé.

La maquette joue les [sons](../../../audio/sons/) et [mots](../../../audio/mots/) sur action uniquement. « Écouter » fait entendre le mot cible de discrimination, jamais la position du bon choix. La lecture autonome d’un mot écrit demande une autre consigne et exclut la prononciation préalable de ce mot. En cas de silence, l’appariement visuel proposé est une activité différente. Le lecteur d’écran garde les noms des deux réponses. Son usage ne permet pas de déduire une lecture autonome.

Pour le jeu final, aucun fond musical pendant la lecture. Éventuel son mat de cube à la pose, moins de 150 ms, coupé au début de la parole et désactivable. Ni son d’échec ni crescendo de série. Les phrases de Kaya et ce bruitage sont des indications de direction, sans nouvel enregistrement dans cette étude.
