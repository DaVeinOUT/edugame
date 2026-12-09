# Illustrations « Tanière » — lot reçu le 9 décembre 2026

Générées hors du jeu par le porteur (ChatGPT) à partir de `../images-a-generer.md`.
265 images sur 355 : la génération a été suspendue par la limite du service.

- `provenance.json` : demande et prompt de chaque image reçue.
- `pending-requests.json` : les 90 images encore à générer (86 mots et les 4 diplômes).

Intégration : `node scripts/art/import-taniere.mjs <dossier reçu>` copie les cartes
(WebP 640 × 896 et 160 × 224) dans `assets/cards/`, réduit mots et avatars à
256 × 256 dans `assets/mots/` et `assets/avatars/`, puis régénère
`js/data/card-art.js` et `js/data/pictures.js`. Relancer la même commande avec
le lot complet ajoute les images manquantes ; un mot sans image garde son émoji.

Ces fichiers de documentation ne sont pas servis aux enfants.
