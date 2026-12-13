# Illustrations « Tanière »

Générées hors du jeu par le porteur (ChatGPT) à partir de `../images-a-generer.md`.
Premier lot reçu le 9 décembre 2026 (265 images), lot complet le 13 décembre 2026 (355 images sur 355).

- `provenance.json` : demande et prompt de chaque image.
- `pending-requests.json` : images restant à générer (vide).
- Trois mots ont un fond crème au lieu d'un fond transparent : neige, lettre, page.

Intégration : `node scripts/art/import-taniere.mjs <dossier reçu>` copie les cartes
(sons, exploits, diplômes ; WebP 640 × 896 et 160 × 224) dans `assets/cards/`, réduit mots et
avatars à 256 × 256 dans `assets/mots/` et `assets/avatars/`, puis régénère
`js/data/card-art.js` et `js/data/pictures.js`. Un mot sans image garde son émoji.

Ces fichiers de documentation ne sont pas servis aux enfants.
