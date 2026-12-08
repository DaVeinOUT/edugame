# Kaya v3 — modèle généré par IA, retouché et animé dans Blender

Date : 8 décembre 2026. Le jeu charge `assets/kaya/kaya-production-v3.glb`.
La v2 est archivée intacte dans [`../v2/kaya-production-v2.glb`](../v2/kaya-production-v2.glb),
hors du site servi aux enfants.

## Pourquoi

La v2 (sphères et volumes assemblés à la main dans Blender) était jugée laide
par le porteur du projet. La v3 part d'un maillage généré par IA à partir de la
fiche de personnage (`../kaya-turnaround-v1.png`), puis retouché pour le jeu.

## Provenance

| Étape | Outil | Détail |
|---|---|---|
| Génération | SAM 3D (Meta), via le service Higgsfield | Image d'entrée : vue de face recadrée de la fiche. Coût : 1 crédit, accordé par le porteur du projet. Fichier brut conservé : [`kaya-sam3d-source.glb`](kaya-sam3d-source.glb) (1 713 448 octets, 16 368 triangles, texture 1024²). |
| Retouche, gréement, animation | Blender 4.5.9, script [`scripts/kaya/build_v3.py`](../../../../../scripts/kaya/build_v3.py) | Entièrement scripté, rejouable. Source éditable : [`kaya-production-v3.blend`](kaya-production-v3.blend). |

La licence d'usage du résultat SAM 3D (modèle Meta) et les conditions du
service Higgsfield n'ont pas été relues ici : à vérifier avant toute diffusion
publique du jeu.

## Ce que fait le script

1. Soude les coutures UV (10 463 → 8 186 sommets) pour lisser et pondérer sans fissure.
2. **Matière** : le GLB brut déclare un pelage métallique (`metallic = 1`,
   `roughness = 1`). Sans carte d'environnement, Three.js l'aurait rendu presque
   noir. Passage en matière mate (`metallic = 0`, `roughness = 0.82`).
3. **Mèche** : l'IA avait gonflé la petite touffe de la fiche en crête. Lissage
   local (312 sommets) qui garde une touffe discrète.
4. **Queue** : absente du maillage brut. Tube enroulé vers le haut, bout sombre,
   texture peinte par le script (taches et bout sombre, 128 × 512).
5. **Paupières** : les yeux sont peints. Deux coques lisses posées sur le visage
   (`Eyelid L`, `Eyelid R`), avec deux formes : `BlinkHalf` (demi-fermée, sur la
   surface) et `Blink` (fermée, avec un trait de cils). La pose ouverte est
   repliée sur le bord haut de l'œil et n'a pas de surface visible.
6. **Squelette** de 16 os : `root`, `spine`, `head`, `jaw`, `upperarm.L/R`,
   `paw.L/R`, `thigh.L/R`, `hindpaw.L/R`, `tail.0` à `tail.3`. Poids calculés
   par régions douces (tête, mâchoire, pattes, queue), pas de chaleur automatique.
7. **Huit clips** aux noms attendus par `js/ui/kaya-animation.js` : `idle`,
   `greeting` (patte avant droite levée vers l'avant et l'extérieur, coussinet
   visible de face), `attentive`, `speaking`
   (mâchoire), `helping`, `encouraging`, `celebrating` (petits bonds, queue
   rapide), `resting` (tête basse, yeux fermés).

## Mesures

`python3 scripts/kaya/validate_glb.py --joints 16 --max-bytes 2621440 assets/kaya/kaya-production-v3.glb`

- 2 180 656 octets (limite du chargeur : 3 Mo) ;
- 18 006 triangles, 11 409 sommets exportés, tous pondérés ;
- 1 skin, 16 articulations, 8 clips (2,5 à 5 s), 3 images embarquées (pelage, queue, paupières) ;
- aucune ressource externe ni extension requise.

## Rejouer

```bash
'/Volumes/Blender/Blender.app/Contents/MacOS/Blender' --background --python scripts/kaya/build_v3.py -- --src docs/design/kaya-compagnon/production/v3/kaya-sam3d-source.glb --out /tmp/kaya-v3.glb --blend /tmp/kaya-v3.blend
python3 scripts/kaya/validate_glb.py --joints 16 --max-bytes 2621440 /tmp/kaya-v3.glb
```

## Cadrage dans le jeu

Le corps v3 est profond (corps allongé, queue) : de face, la tête est plus
proche de la caméra et la perspective la grossit. `js/ui/kaya-3d.js` réduit
désormais l'échelle d'une part de ce facteur pour que les oreilles et les pattes
restent dans le cadre. Captures réelles (Brave, 390 × 844, sans vidéo faute du
binaire ffmpeg de Playwright) : `docs/verification/2026-12-08/kaya-v3/runtime/`.

## Rendus

Dans `renders/` : maillage SAM brut, v2 pour comparaison, puis v3 de face,
trois quarts, profil, dos, et les poses salut, clignement, repos et aide
(rendus EEVEE de contrôle, pas des captures du jeu).

## Limites connues

- Les poids sont calculés par régions, sans retouche manuelle : une pose
  extrême (patte très haute) peut encore pincer l'épaule.
- La bouche est peinte : la parole bouge le menton, pas de lèvres.
- Le visage du maillage IA est légèrement asymétrique.
- Validation visuelle par le porteur du projet : à faire.
