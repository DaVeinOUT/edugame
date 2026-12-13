# Chez Kaya · laboratoire interactif

[Retour au dossier de design](../README.md) · [Ouvrir la scène sur le serveur local](index.html)

Cette démo compare trois comportements du même bébé jaguar. Elle reste hors de l’application et de son cache. Elle n’utilise aucun compte, aucune entrée du microphone, aucun profil du jeu et aucun service de conversation. Les réactions sont écrites à l’avance.

## Essai en une minute

Le fichier autonome **Kaya.html** s’ouvre directement dans un navigateur récent, même sans connexion. Commencer par le niveau 3, affiché par défaut.

1. Toucher la carte de la moto, puis caresser le front de Kaya. Choisir **Je reviens**. Il accueille l’enfant avec sa carte et la pose du câlin. Refaire le test après le papillon pour voir un accueil joueur.
2. Choisir **1 Vivant**, bouger le doigt ou la souris dans la pièce. Essayer **Profil**, **Oreilles** et **Respirer**. La tête s’oriente, chaque oreille frémit, les paupières clignent et la queue accompagne le corps.
3. Choisir **2 Attachant**, toucher **Coucou**, effleurer Kaya, lui faire suivre le papillon puis lancer **Sieste**. Le ciel s’assombrit. Toucher Kaya pour le réveiller. Il se repose aussi après environ 48 secondes d’attente active hors lecture.
4. Retourner dans **3 Compagnon**. Choisir **On lit ?**, puis **Écouter**. Essayer « lala », réécouter, choisir « lama ». Le regard reste centré pendant le choix. L’ordre change au prochain essai. Cet exemple de discrimination ne mesure aucun acquis et ne distribue rien.
5. Le bouton de la bulle rejoue le mot ou le petit son associé. Décochez **Petits sons de Kaya** pour garder les mots seuls. Le haut-parleur du bandeau coupe tous les sons. Le réactiver ne lit aucun mot automatiquement. Échap ferme les réglages ou quitte l’exercice.

La mémoire de niveau 3 conserve uniquement la carte choisie et le dernier style de jeu (câlin ou papillon) sous `demo-kaya:taniere:v1`. Une nouvelle carte remplace la précédente. Les autres niveaux n’écrivent rien. Aucun nom, historique d’erreurs, âge ou horodatage. Selon le navigateur, les données sous `file://` peuvent être temporaires ou dépendre du chemin du fichier. Un refus d’effacement est signalé.

## Comment ça fonctionne

- [kaya.js](kaya.js) pilote la scène, le toucher, le clavier, les préférences et la voix. [room.css](room.css) adapte la tanière, ses cartes et la fenêtre aux formats de consultation.
- [renderer.js](renderer.js) réutilise le [modèle de production v3](../../../../assets/kaya/kaya-production-v3.glb) de 2 180 656 octets, ses 16 os, ses huit clips et le [mélangeur d’animations](../../../../js/ui/kaya-animation.js) du dépôt. Les petits mouvements, le cadrage de profil, les deux déformations des oreilles et la correction des paupières se font en mémoire. Le regard est porté par la tête. Les pupilles de ce modèle sont peintes.
- [Three.js r180 et GLTFLoader](../../../../js/vendor/three/README.md) sont locaux, sous licence MIT. Une scène WebGL, résolution plafonnée à 860 px par côté, boucle limitée à environ 32 images/s et interrompue en arrière-plan, hors champ, pendant les réglages ou en mouvement réduit. En cas de panne, les [poses fixes](../../propositions-accueil/img/) maintiennent les commandes et les sous-titres.
- Kaya s’exprime par des appels brefs, trilles, soupirs et ronronnements créés avec Web Audio. Les gestes continuent en mode silencieux. Les phrases restent écrites dans les bulles. La mâchoire accompagne les petits appels du jaguar.
- Les quatre mots viennent de [Lingua Libre, Poslovitch, CC0](../../../../audio/ATTRIBUTIONS.md). Une voix humaine distincte lit uniquement « ananas », « lion » ou « moto » quand on choisit une carte et « lama » sur demande dans l’exercice. La réécoute est possible au même endroit. Pas de phrase de synthèse ni de parole au retour dans la pièce.
- Les cartes et objets sont des WebP fournis pour EDUCA. Les [conditions du modèle source](../../kaya-compagnon/production/v3/README.md) restent à examiner avant diffusion publique. Rien n’est publié.

## Reproduire depuis la racine du dépôt

La version source emploie des modules ES. Pour l’ouvrir, utiliser par exemple `python3 -m http.server 8765 --bind 127.0.0.1` et [l’adresse locale](http://127.0.0.1:8765/docs/design/masterclass/kaya/). Le fichier HTML autonome est fabriqué séparément. Ne pas ouvrir directement le fichier source index.html sous file:// pour juger la 3D.

```sh
D=docs/design/masterclass/kaya
node "$D/portable.mjs" /tmp/Kaya.html
CHROMIUM_PATH="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" node "$D/verifier.mjs" /tmp/Kaya.html
```

[Le contrôle](verifier.mjs) ouvre la source et le fichier autonome hors ligne. Il couvre le rendu, les commandes sur six largeurs, la séparation des bruitages et des mots, la mémoire, l’ordre des réponses, le clavier, le mouvement réduit, la perte de contexte, l’absence du modèle et un refus d’effacement. Les tests de navigateur sont muets. Il reste à écouter la voix sur le matériel cible et à observer le jeu avec un enfant.
