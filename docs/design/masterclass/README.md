# EDUCA · La tanière de Kaya

**Revue du 13 décembre 2026 · direction C avec l’album de B · proposition à choisir**

[Comparer le jeu et la proposition](comparer.html) · [Jouer la maquette](index.html) · [Recherches](recherches.md) · [Système visuel, voix et Kaya](systeme.md)

**Nouvel essai séparé** · [Kaya en 3D, trois niveaux de présence](kaya/README.md). La maquette des sept écrans conserve ses poses fixes.

**Je recommande de garder une seule porte et de donner à l’album la silhouette d’un vrai livre.** On reconnaît ce qu’on peut faire avant de lire les étiquettes. Derrière la porte, la pièce s’efface le temps de déchiffrer. Au retour, le livre a changé de couverture et le cube rejoint les autres.

| Le jeu à la première visite | Proposition en cours de parcours |
|---|---|
| ![Accueil actuel, porte du a et bulle répétée](avant/accueil-375.jpg) | ![Accueil proposé, livre à gauche, porte du m à droite et Kaya au sol](apres/accueil-375.jpg) |

**Pour essayer.** Ouvrir [index.html](index.html) localement en conservant le dépôt autour du dossier. Toucher le renard pour choisir un profil, puis la porte. Écouter, essayer « lala », afficher les syllabes, choisir « lama ». Ouvrir la carte, écouter /m/ puis « moto », revenir au livre et à la pièce. La roue de l’accueil ouvre un exemple adulte fictif. Le [comparateur](comparer.html) donne un accès direct à chaque écran. Les deux fichiers fonctionnent aussi en servant la racine du dépôt en local.

## 1. Ce que voit l’enfant aujourd’hui

Référence [3e8ebbf](https://github.com/DaVeinOUT/edugame/commit/3e8ebbfe69e6c2a1e7f515dfea79526d190a34bb). Parcours sur serveur local sous Brave avec une session vierge, bruit coupé, profil de démonstration Léa, premier groupe d’âge et jungle. Création, sélection du profil, leçon entière, bilan, retour, album, retournement d’une carte et défi de lecture avant le suivi adulte. Les captures viennent du jeu, avec la même session redimensionnée. Il s’agit d’observations d’interface, sans observation d’un enfant. Les vues proposées illustrent une autre séance. Le comparateur sert à juger la composition et les actions, sans prétendre à un test A/B.

Les 355 illustrations existantes couvrent 76 cartes, 263 mots et 16 avatars. Les matières sont déjà cohérentes. Le jeu prend en charge les profils locaux, les voix de secours et la 3D. L’audit d’octobre et les travaux intermédiaires de décembre ne décrivent pas tous l’état actuel. L’Élo visible a déjà été retiré, le lot d’images est complet et le parcours clavier repasse.

| Écran observé | Ce qui aide | Friction observable et risque à tester | Captures actuelles en px |
|---|---|---|---|
| Accueil | Cube ambre, porte et album visibles d’emblée | Les deux arches se ressemblent. La même longue phrase est visible deux fois. À 375 px « Niveaux » passe sous la bande du bas et « Options de Kaya » se pose sur le coussin. À 768 px la fenêtre vide domine la porte | [375](avant/accueil-375.jpg) · [768](avant/accueil-768.jpg) · [1440](avant/accueil-1440.jpg) |
| Profils | Animal, prénom, repère utilisable avant de savoir lire | La pièce cède la place au vert clair. Le dessin de Kaya change et la question revient en bas. La création a autant de poids visuel qu’un profil connu | [375](avant/profils-375.jpg) · [768](avant/profils-768.jpg) · [1440](avant/profils-1440.jpg) |
| Leçon | Feuille claire, grands choix accessibles au doigt | Sur cette question de détection orale, deux haut-parleurs n’indiquent pas clairement ce qu’ils rejouent. Les pouces pourraient évoquer une appréciation. « Masquer Kaya » mesure 68 × 38 px à 375 px, sous la cible maison | [375](avant/lecon-375.jpg) · [768](avant/lecon-768.jpg) · [1440](avant/lecon-1440.jpg) |
| Réussite | La sortie existe, le prochain son est proposé | Les étoiles, le score et le départ immédiat occupent l’espace. Le son rencontré n’apparaît plus dans ce bilan | [375](avant/reussite-375.jpg) · [768](avant/reussite-768.jpg) · [1440](avant/reussite-1440.jpg) |
| Album | Le prochain son invite à jouer. Une première vraie image attire l’œil | Sur cette vue 2/76, la majorité des emplacements visibles sont vides et le sous-titre passe devant la dernière rangée visible | [375](avant/album-375.jpg) · [768](avant/album-768.jpg) · [1440](avant/album-1440.jpg) |
| Carte ouverte | Illustration entière et lettre native très lisible | « Continuer » n’indique pas où revenir. Aucun choix visible entre réécouter le son et le mot | [375](avant/carte-375.jpg) · [768](avant/carte-768.jpg) · [1440](avant/carte-1440.jpg) |
| Adultes | Accès séparé, aides distinguées, détail par compétence | Sur petit écran, création du code avant les observations, onglets tronqués latéralement et message enfant encore présent. Un parent doit chercher quoi essayer | [375](avant/adulte-375.jpg) · [768](avant/adulte-768.jpg) · [1440](avant/adulte-1440.jpg) |

Deux moments supplémentaires documentent [le premier choix d’avatar](avant/creation-375.jpg) et [l’accueil après la séance](avant/retour-375.jpg). Les trois formats figurent dans [avant/](avant/). L’alerte de cache observée avec service worker bloqué pendant un premier essai a disparu lors du parcours retenu avec service worker autorisé. Elle est exclue des conclusions.

## 2. Les principes qui changent le dessin

1. **Reconnaître avant de lire.** Un livre, une porte et un cube ont chacun un comportement stable. Cible maison de 56 px, action au toucher, aucun glissement obligatoire. [Motricité et attention](recherches.md#1-trouver-la-porte-sans-lire)
2. **Quand on lit, enlever ce qui peut souffler la réponse.** Pas de lama illustré devant les mots, pas de regard vers un choix. Le mot-repère peut rester oral si toutes ses lettres ne sont pas connues. [CP et CE1](recherches.md#2-du-graphème-au-sens)
3. **Dire ce qui vient de se passer.** « Tu as trouvé lama ! » décrit une sélection. Le score seul ne permet pas de dire que l’enfant sait lire ce mot seul. [Motivation](recherches.md#3-faire-revenir-par-le-plaisir-de-savoir-faire)
4. **Une voix, puis de l’attente.** Une seule transcription dans l’espace prévu. La réécoute et l’aide restent disponibles même si Kaya est masqué. [Regard et posture](recherches.md#4-une-présence-qui-sait-attendre)
5. **Donner une issue à chaque obstacle.** Contrastes mesurés, intitulés accessibles, sons locaux, choix de l’espacement, mouvement réduit. Une tâche visuelle de secours doit rester distincte d’une reconnaissance auditive. [Accès équivalent](recherches.md#5-confort-de-lecture-et-accès-équivalent)

Les [trois applications étudiées](recherches.md#6-comparaison-de-pratiques-publiées) éclairent trois décisions précises, la segmentation sur demande, le retour au sens et le détail des aides. La mise en scène prolonge le [choix C + B](../../../DESIGN.md). A reste une piste pour consulter le chemin. B en plein écran sur l’accueil placerait la collection avant la lecture. Je conserve donc l’album dans la pièce, où l’enfant peut l’ouvrir à sa guise.

## 3. Sept écrans, une même histoire

| Ouvrir la maquette | Décision proposée | Ce qu’il faut regarder |
|---|---|---|
| [Accueil](index.html#accueil) | La fenêtre devient une couverture cousue. Le cube « m » flotte visuellement dans l’embrasure. Les derniers sons se touchent | Sans lire « Jouer », l’enfant prend-il la porte ou ouvre-t-il d’abord le livre ? |
| [Profils](index.html#profils) | Même mur, animaux en relief et repères indépendants de la couleur. Reprendre le vrai repère du profil lors de l’intégration | Peut-il se retrouver parmi des avatars proches ? |
| [Leçon](index.html#lecon) | Dernier essai de discrimination. « lala » et « lama » n’ont qu’une lettre différente. Réécoute libre. L’aide sépare les deux mots de la même façon | L’enfant doit-il quitter les lettres des yeux pour comprendre la consigne ? |
| [Réussite](index.html#reussite) | Le mot trouvé précède la carte. Sortir immédiatement ne fait rien perdre | L’enfant peut-il raconter ce qu’il a trouvé ? |
| [Album](index.html#album) | Les cartes de sons disponibles d’abord et une seule invitation à venir. Une page à la fois, sans liste de manques | Retrouve-t-il une ancienne carte sans parcourir 76 cases ? |
| [Carte ouverte](index.html#carte-m) | Illustration intégrale 5:7 et deux écoutes. Le retour ramène le focus à la bonne pochette | Distingue-t-il /m/ de « moto » ? |
| [Espace adulte](index.html#adulte) | Résumé après la protection habituelle. Trois modalités de réponse et un geste à essayer ensemble | L’adulte peut-il expliquer la réussite avec aide et choisir une activité en moins d’une minute ? |

| L’exercice | La trace laissée | Le mot-repère |
|---|---|---|
| ![Choisir entre lala et lama](apres/lecon-375.jpg) | ![Album avec la dernière pochette du m](apres/album-375.jpg) | ![Carte moto avec deux écoutes](apres/carte-375.jpg) |

Illustrations de mots, avatars et cartes sous [assets/](../../../assets/), poses de Kaya v3 issues des rendus de décembre et pictogrammes repris de [l’interface existante](../../../js/ui/icons.js). Aucun nouveau dessin de personnage. [Palette, contrastes, mesures, composants, mouvements, son et partition de Kaya](systeme.md).

### Ce qui change au prochain passage

- **Premier jour.** Un avatar, une porte et une invitation. Aucun compteur à zéro à remplir. Quand le profil n’a aucune carte, le livre explique comment une page se remplit.
- **Fin de séance.** Le cube rappelle une étape parcourue. La carte, si elle vient d’être obtenue, est déjà dans le livre. Le geste d’ouverture ne conditionne aucun gain. Sans carte nouvelle, afficher le son pratiqué et proposer de rentrer.
- **Après une nuit ou un mois.** Même lieu, même carte en couverture, mêmes enregistrements à retrouver. L’enfant peut faire entendre un son familier à un proche. La porte propose le prochain travail ou une révision déjà prévue par le moteur. Une seule nouvelle pochette, sans date limite.
- **Si l’enfant ferme.** Kaya se repose sans reproche. Aucun besoin à satisfaire, rappel pressant, série perdue ou classement. À la limite quotidienne, garder le repos et les règles existantes. L’album reste consultable dans les limites du profil.

### Frontière entre démonstration et produit

La démo simule une séance déjà engagée dont le bilan permet la carte « m ». Elle ne calcule aucun score et ne sauvegarde rien. L’option « Sans son » devient un appariement avec modèle, sans nouvelle carte. Le choix de l’espacement et le masquage de Kaya durent le temps de la page, par profil fictif. Les sons et mots sont réels. Les poses fixes montrent les emplacements. Le jeu conserve son modèle 3D. Aucun accès aux données locales du jeu, aucune authentification dans l’écran adulte fictif.

Dans le produit, utiliser uniquement les gains de [finishSession](../../../js/core/session.js). La carte de son exige au moins une étoile et l’absence de cette carte dans la collection. Deux essais peuvent ouvrir la suite sans carte. Plusieurs gains sont possibles. La porte suit [nextActivity](../../../js/screens/hub.js), y compris les révisions. Conserver les identifiants, les badges, la protection adulte et les aménagements.

La maquette réduit volontairement le champ à une page de sons dans la jungle. Pour l’intégration, ajouter un tiroir secondaire « Explorer » sous l’étagère pour Chemin, Jeux et Niveaux, des pages Sons, Exploits et Diplômes dans le livre et un accès aux profils nouveaux selon les droits existants. Préserver tous les outils adultes derrière leur protection. Vérifier la distinction des essais guidés, de la réécoute, des supports audio et des combinaisons. Si le détail manque, écrire « information indisponible ». Les nombres du prototype sont des exemples.

## 4. Feuille de route après choix

Estimation de conception et développement en jours-personne pour une personne connaissant le dépôt, avec les ressources existantes. Inclut les tests par lot. Les délais de recrutement, l’enregistrement d’une voix et une refonte du modèle sont exclus.

| Lot | Résultat visible | Charge | Risque principal | Vérification de sortie |
|---|---|---:|---|---|
| 0 · Observer | Fiche de décision sur la porte et l’album | 0,5–1 j | L’adulte montre la réponse | Test sans indication puis avec voix, noter premier geste et hésitations |
| 1 · Entrer | Tanière, profil, accès secondaires, première visite et retour | 2–3 j | Perte d’une route ou confusion entre enfants | Profils homonymes, badges, plafond, trois univers, toutes les routes au clavier et à 375 px |
| 2 · Lire | Une consigne, deux niveaux de soutien, sortie et reprise | 2–4 j | Réponse soufflée ou résultat mal attribué | Inverser les réponses, couper le son et vérifier le détail enregistré après reprise |
| 3 · Retrouver | Bilan contextualisé, livre paginé et deux écoutes | 2–3 j | Double gain ou ancienne carte inaccessible | Zéro, un et plusieurs gains, ancien profil, 76 cartes, réseau coupé, Échap et retour du focus |
| 4 · Accompagner | Poses et transitions de Kaya reliées aux vrais événements | 1,5–3 j | Distraction ou rendu actif hors écran | Une seule scène, arrêt en arrière-plan, modèle absent, WebGL perdu, réduction système et profil |
| 5 · Comprendre | Observation adulte et prochaine activité expliquées | 1,5–3 j | Conclusion trop forte ou accès exposé | Vérifier les dénominateurs sur historique partiel, code, rôles, classe et lecture sans couleur |
| 6 · Consolider | Version candidate vérifiée hors ligne | 1,5–3 j | Écart entre émulation et matériel | Tests unitaires et navigateur, installation propre et mise à jour, VoiceOver et TalkBack, appareils réels, build et contrôle du cache |

**Total estimé de 11 à 20 jours-personne.** Décision proposée maintenant, retenir cette tanière pour l’essai du lot 0. Aucun lot d’intégration n’est engagé.

### Protocole d’essai du lot 0

Avec accord de l’adulte et assentiment de l’enfant, prévoir un premier petit groupe de 5 à 8 ans de niveaux différents. Utiliser uniquement des profils fictifs. Laisser arrêter à tout moment. Aucune vidéo, voix ou donnée personnelle nécessaire. Alterner l’ordre jeu et maquette avec des tâches équivalentes. Ne pas comparer les taux de réussite des deux exemples différents capturés ici.

1. Dire « Tu veux jouer avec Kaya ? » sans pointer. Noter le premier contact, le délai avant action et le besoin d’aide. Si plusieurs enfants visent le livre pour jouer, retravailler l’arche avant l’intégration.
2. Demander « Tu peux écouter encore ? » Observer les erreurs de cible, le recours aux syllabes et toute distraction par Kaya. Un choix masqué ou impossible à atteindre bloque le lot.
3. Proposer « Montre-moi ta carte », puis laisser l’enfant arrêter. Au retour, observer s’il retrouve spontanément le livre. Ne pas suggérer de rejouer.
4. Demander à l’adulte ce que l’enfant a fait seul et ce qu’il essaierait ensuite. S’il confond guidage et autonomie, revoir le résumé. Un petit essai oriente le design et ne prouve aucune efficacité pédagogique.

## 5. Contrôles effectués

- Jeu de référence sous Brave, 161 tests unitaires et 47 tests navigateur réussis, dont la leçon au clavier. Contrôle du cache à jour, 833 entrées. Aucun fichier de jeu ni de publication modifié.
- 27 captures du jeu et 21 de la maquette, fenêtres CSS 375 × 812, 768 × 1024 et 1440 × 900. Les 21 paires du comparateur s’ouvrent localement.
- [Contrôle reproductible](verifier.mjs) avec Playwright et axe-core sur sept écrans à cinq formats, les trois ci-dessus plus 320 × 720 et 1024 × 768. Aucun débordement horizontal de page, aucune intersection entre rectangles de commandes testés ni violation détectée par les règles sélectionnées. Parcours clavier, lecture de fichiers sonores, changement de profil, assistance et mode silencieux exercés. Exécuter depuis la racine avec `CHROMIUM_PATH` défini, puis `node docs/design/masterclass/verifier.mjs`. L’option `--captures` actualise seulement les images proposées.
- Les contrôles automatisés ne valident pas la qualité de prononciation, la compréhension, la conformité complète, un lecteur d’écran réel ou l’usage tactile en main. Ces vérifications restent ouvertes.
