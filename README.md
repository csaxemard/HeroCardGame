# Hero Card Game
v0.3.11


## Concept
Ce projet adapte au format numérique le jeu de cartes [Hero Card Game](https://www.instagram.com/hero_cardgame/), créé par Gricha Saxemard.  
Plateformes cibles : Web et mobile  
- Site web provisoire : [hero-card-game-nu.vercel.app](https://hero-card-game-nu.vercel.app/)


<br>


<!-- ## Backlog -->
<details><summary><h2 style="display: inline-block; width: 90%;">Liste de tâches</h2></summary>

### Actuelles
- 🔹 (PrototypeMatch)
    - Corriger Match avec la refactrorisation / simplification de Card

    - Il faut que j'arrête de faire du refactoring. Tout n'a pas besoin d'être parfait avant de passer à l'étape suivante. Si ça pose problème plus tard je changerai, mais je laisse le choix simple pour l'instant.
    - Il faut que j'arrête de le voir comme un jeu multijoueur, il faut que j e le voie comme un jeu solo et je ferai les ajustements après.
    - Ok, j'ai fait les designs de cartes.
    - Maintenant la prochaine étape c'est de faire un match

    - Préparation :
    - Ajouter les artworks ✓
    - Decks
        - SheepSheep
            - Deck (30) :
            - 31 Petit mouton *3
            - 33 Mouton bouffi gris *3
            - 16 Dragon de la Lumière *3
            - (Mouton nuage *3)
            - 2 Mouton légendaire *3
            - 32 MoutMouton *3
            - 111 Gardienne des moutons *3
            - 243 Mouton des montagnes *3
            - 17 Mini ange céleste *1
            - 83 Elixir de résurrection *3
            - 10 Sad robot *1
            - 161 Sacrifiez vos rêves *1
            - 146 Alliance des royaumes SheepSheep *3
            
            - Extradeck (12) :
            - 34 Loukine IV, Roi Mouton Doré *3 (héros)
            - 82 Grichoune VI, Roi Mouton Noir de la Nuit *3 (dark)
            - 126 Crikinou V, Roi Mouton Arc-en-Ciel *3 (multi)
            - 264 Dounietchka VII, Reine Moutonne des Rêves *3 (half)
        - GigaBeast
            - Deck (30) :
            - 171 Berceau des Giga Beast *3
            - 38 Chat Géant des Prairies * 2
            - 165 Chiot Géant des Montagnes * 2
            - 168 Lapin Géant des Forêts * 2
            - 170 Cheval Géant des Nuages * 1
            - 172 Sur les Traces des Giga Beast * 3
            - 433 Rainbowpath Giga Beast * 2
            - 431 Wake Up Giga Beast *3
            - 432 Playtime Giga Beast *2
            - 434 Daycare Giga Beast *3
            - 83 Élixir de Résurrection *2
            - 17 Mini Ange Celeste *1
            - 16 Dragon de la Lumière *3

            - exDeck (11) :
            - 169 Ours, Bête Colossale des Cascades * 3 (héro)
            - 500 Gabbinella, Sorcière de l'Académie de Magie * 3 (dark)
            - 175 Panda, Bête Titanesque des Mondes * 1 (multi)
            - 127 Anatheos, Dragon Prismatique Arc-en-Ciel * 1 (multi)
            - 173 Hamster, Bête Gigantesque des Champs * 3 (half)
        p1: {
            name: "Christian",
            deck: [31, 31, 31, 33, 33, 33, 16, 16, 16, 2, 2, 2, 32, 32, 32, 111, 111, 111, 243, 243, 243, 17, 83, 83, 83, 10, 161, 146, 146, 146,],
            exDeck: [34, 34, 34, 82, 82, 82, 126, 126, 126, 264, 264, 264,]
        },
        p2: {
            name: "SadRobot2026",
            deck: [171, 171, 171, 38, 38, 165, 165, 168, 168, 170, 172, 172, 172, 433, 433, 431, 431, 431, 432, 432, 434, 434, 434, 83, 83, 17, 16, 16, 16,],
            exDeck: [169, 169, 169, 500, 500, 500, 175, 127, 173, 173, 173,]
        },
    - Ajouter l'option masquer le header ✓, Faire un composant DebugPrototypeMatch ✓, PrototypeMatch ✓
    - PrototypeMatch faire une box qui se resize en gardant le même format en fonction de la window's size ✓
    - Board, continuer d'ajouter les éléments de match (mains, construire jsx du board en fonction de l'état du jeu dans futur PrototypeMatchManager, copier l'UI de dueling book (bouton Quitter le match, log à droite, profils, carte en haut à gauche qui s'affiche au Rclick d'une carte))
    - Ecrire les effets des cartes des decks

    - Le match
    - Pour ça il me faut :
        - Une interface de match
        - Un deck
        - du code qui fait que :
            Tourner les phases de la partie
            Draw phase : ajoute 4 cartes du deck à la main
            standby : me propose de mettre un héro
            flip : me permet d'invoquer normalement 1 seule fois, (de poser toutes les cartes que je veux de ma main, de retourner une carte qui n'a pas été invoquée ce tour, et d'invoquer spécialement un demi-héros de mon extra-deck)
            battle : me permet d'attaquer le héro adverse avec soit mon héros, soit un de mes combattans sur le terrain, si sur le terrain adverse il y a un combattant sur les zones épées, alors je ne peux target ceux là avant le héro, et un seul de mes héros / combattants peut faire une attaque par tour (1 seule attaque restante, comme l'invocation normale)
            déplacement : (Me permet de muter un demi-héros sur mon terrain du mode combattant vers le mode héros et inversement)
            end phase : rien
            Tour de l'adversaire, rien 

### Suivantes
- (PrototypeMatch) Fix le layout du match qui break quand on resize la window.
    - A la manière de dueling book, un div.content qui a un scale et des margin calculées au resize
    - Je pense le faire d'abord pour la page match, pas tout le site
    - Et ajouter le bouton qui collapse le header
- (PrototypeMatch) Faire un deck, avec juste 3 héros et 30 combattants / artefacts sans leurs effets
- (PrototypeMatch) Faire un match simple. Juste attaque et défense, on se tape dessus, une invocation normale par tour
- (PrototypeMatch) Ajouter effet simple : Combat + ou - atk def


### Idées
- Bugs
    - (web/Card) fix: removeEventListener("keydown", handleEscape) not working in ModalCardFullscreen
    - (web/PrototypeMatch) fix : card flickering on first rendering (because it waits for correct cardCurrentWidth to be computed).
        - Maybe organize card layout via absolute and left: px like duelingbook instead of percentages
- Config
    - (web/Board) refactor: Deck et Graveyard doivent render des Card (avec isFaceDown si besoin), pas juste des img
        - Peut-être faire un composant FaceDownCard ?
    - (web) Captcha / Protections anti bots
    - (serv) Configurer un des serveurs de l’école pour servir mon site
    - (back) Mettre toutes les cartes dans une base de données au lieu de variable js
    - (cartes) Prendre d'autres cartes / familles depuis duellingbook
    - (cartes) Mettre un filigrane sur chaque carte, c’est important, xnconvert il le fait. (Je peux l’enlever pour l’exam peut-être). Associer l’id de rainbowpath et gricha pour que eux utilisent les cartes sans filigrane peut-être ?
- Match
    - (web/Match) Add basic match steps required to win
    - Pouvoir Rclick sur une carde du ModalChoseCard pour l'avoir en grand

    - (réfl) je me demande si à ce stade je ne mettrais pas déjà en place la bdd, ça ne devrait pas être trop long i guess ? Compliqué surement pas. Cenqui est difficile c'est que si je le fais maintenant au lieu de le hardcoder d’abord je risque de devoir modifier les tables pour suit my needs après et ça c’est chiant je crois.
    - 🔹(web/Match) Turn 0 - Phase 0. Basique.
        - Ensuite on aura le début de partie. Nourrir le deck avec 30 random cards de type non hero ou darkhero.
        - ensuite regarder les règles pour savoir c’est quoi la première étape de la partie. Je suppose qu’il faut choisir un héro à mettre en premier ?
        - d’ailleurs on a combien de lp ? Il me semble qu’il n’y a pas de LP et que c’est seulement quand l’adv n’a plus de héro qu’on a gagné
    - ce serait tellement stylé d’avoir une version mobile pour que gricha et louka puissent faire des batailles en ligne, des decks etc
    - Ensuite il faudra regarder les règles pour voir la suite du déroulement de la partie après la pose du héro, chaque joueur pioche des cartes ? Combien ? Il faudra que je représente la main aussi, que j’aie un moyen de l’afficher
    - Je vais peut-être enlever la perspective parce qu’elle est un peu galère, ah j’ai pas essayé de la mettre en absolute aussi on verra. Ce qui serait bien ce serait de ne pas avoir une perspective mais une grid controllée, avec des vraies diagonales. Mais bon ça c’est de la déco ce sera pour après. 
    - maintenant que les joueurs ont pioché il faut faire la phase 0 où on pose chacun ses cartes face verso. Et ensuite il faut décider qui va commencer en premier.
    - Et ensuite tour 1 - premier joueur, qu’est-ce qu’il a comme options ? Il peut poser un monstre, invoquer par rituel un dark héro etc etc, implémenter les règles une par une, mais d’abord celles de base qui permettent d’avoir une partie complète. Pas d’invocation, pas d’effet flip. Pas de dark héro, juste les héros qui se tapent dessus et quand un héro n’a plus de PV il va au extra-cimetière et on choisit un autre héro à mettre à la place, et quand il n’y a plus de héro un joueur a gagné et l’autre a perdu.
    - Coder chaque carte une par une
    - Faire en sorte qu’on puisse faire une partie en temps réel entre deux ordis
    - Ajouter un chat, faire qu'un joueur puisse écrire des messages dans le InfosBox, ou ajouter des émotes
    - Utiliser zustand au lieu de mon système d'observer qui exécute des re-renders (c'est une bibliothèque qui fait exactement ça en arrière-plan mais qui le masque avec du sucre syntaxique)
- Autres parties du site
    - Faire un catalogue de cartes
        - Nécessite la bdd
    - Une page pour créer des decks
- Catalogue (l'actuel Cards viewer)
    - Faire une liste de toutes les cartes en petit à droite, et à gauche la carte sur laquelle on a cliqué
    - Ajouter une option de tri de cartes, par ordre alphabétique, attaque, défense, par famille (ordre alphabétique), par type (eau etc), par role (héros, guerriers, )
    - Et une option de groupement de cartes, par famille, ou toutes mélangées
- Version portable
    - D'abord faire que le site soit responsive ? Et si ça marche pas (trop lent), faire une appli ?
    - On joueurait à l’horizontale ? Je pense ouais ou bien faire des tests d’ui, avec figma peut-être ? Pour voir comment je peux arranger le plateau sur portable
    - Le soucis en react native c’est que il faudra que l’appli télécharge toutes les cartes, donc minimum 300Mo, sans compter React. On peut peut-être réduire la résolution des cartes parce qu’un portable n’a jamais autant de pixels, d’ailleurs sur pc aussi, là ce serait mieux, on serait peut-être à 100Mo c’est déjà mieux
- Style
    - Ajouter des animations sympas
    - Tooltip recording mouse maintain on card (spinner ? [spinners](https://cssloaders.github.io/)), ou bien Rclick simple
    - Apparence du Deck : plus tard je ferai que le composant deck son apparence c’est une pile de cardBack, exactement le nombre de cartes restantes, avec pour chacune un rotate randIntInRange btwn 1 et -1, peut-être une ombre mais c’est trop demandé. Et aussi une anim de mélange du deck.
    - Demander à Gricha l'image cardback des cartes Hero
- Deck builder
    - Choisir sleeves deck (main deck et extra deck) + Upload custom sleeves
- Paramètres
    - Proposer une option pour afficher un chiffre indiquant le nombre d'étoiles sur les cartes, pour les gens qui perdent le fil
- Cartes
    - Replace prototype card designs with the real ones
</details>

<br>

<!-- ## Comment contribuer -->
<details><summary><h2 style="display: inline-block; width: 90%;">Comment contribuer</h2></summary>

### Quick start
- Cloner repo
- Récupérer les dossiers d'assets `cardArtworks`, `cardBacks`, `cards-w215`, `cards-w450`, `cards-w600`, `cards-w1000`, sur mon drive (envoyer un message), et les mettre dans `/packages/web/public`
- Exécuter `npm i`


### Commandes
```plaintext
        npm run dev:back       ->   start http://localhost:3000 && tsx watch src/index.ts
        npm run build:back     ->   tsc
        npm run start:back     ->   node dist/index.js
        npm run dev:web        ->   vite
        npm run build:web      ->   tsc && vite build
        npm run dev:mobile     ->   expo start
        npm run build:mobile   ->   expo build
        npm run build:shared   ->   tsc
```

### Instructions de commit
Mettre à jour le numéro de version dans le readme et app.tsx (et dans package.json)
Vérifier les changements des fichiers, ouvrir le projet pour voir si je n'ai rien oublié
git commit
git tag vX.Y.Z
git push && git push --tags

### Instructions de déploiement
- Déploiement vercel front only
    - [Web] Build
    - copier web/dist dans vercelDist
    - cd vercelDist
    - git commit
    - git push
    - (le déploiement vercel est mis à jour automatiquement)

</details>


<br>


## Ecosystème

### Tech stack
- Back end : Express.js
- Front end : React
- Typescript

### Publication
- Pour l'instant le site est publié sur cloudflare, avec l'url [herocardgame-dist-static.pages.dev](https://herocardgame-dist-static.pages.dev/)
- La démarche est en cours pour qu'il soit publié sous [herocardgame.fr.eu.org](https://herocardgame.fr.eu.org/)

<details>
<summary><h3 style="display: inline-block; width: 90%;">Structure du projet</h3></summary>

- Ce projet est une monorepo comprenant 4 workspaces
```js
HeroCardGame/
    packages/    // Workspaces principaux
        back/      // Backend (Express)
            src/
        web/       // Frontend web (React)
            src/
        mobile/    // Frontend mobile (React Native)
            src/
    shared/      // Eléments partagés entre workspaces
```


</details>



<details>
<summary><h3 style="display: inline-block; width: 90%;">Fonctionnements techniques divers</h3></summary>

- Organisation des components
    - Chaque component peut commencer par une div.ComponentName, main si View, pour le différencier des autres dans le css main.ComponentName
- Pages
    - Liste des routes sont dans /sitemap (plus maintenant)
- Routes
    - Get
        - back:server.ts a une route catch all qui redirige vers web. Il sert aussi les fichiers statics de web/dist
        - web: routes.tsx contient les routes web, il exporte le router et elles sont acccessibles avec router.routes
    - Post 
        - Les routes post sont dans shared:src/index.ts (pas sharedRoutes.ts)
        - Leur logique est dans back:server.ts
- Fonctionnement du shared
    - Dans src :
        - Chaque dossier contient un index.ts qui export * from autreFichierDuDossier.ts
        - Le shared:package.json doit exporter chaque index.js
        - Pour l'utilisation on import 
        - shared n'a pas besoin d'être compilé, ses fichiers sont importés tels quels par les autres packages
- État global de l'application
    - Géré via React Context (AppContext) dans web/src/AppContext.tsx
    - Contient l'état mutable comme le thème actuel, et des utilitaires comme setPageTitle
- Gestion des thèmes
    - Thèmes "light" et "dark" définis dans web/src/themes.ts
    - Variables CSS injectées dynamiquement dans le head via loadThemesStyles() appelée dans main.tsx
    - Thème stocké dans localStorage, appliqué sur #app avec classe "dark" pour le thème sombre
- Types TypeScript
    - Définis dans web/src/types.d.ts pour les types partagés (Theme, AppState, etc.)
    - Utilisés pour typer l'état et les props des composants
- Configuration de build
    - Vite pour le web avec alias : '@' pour src/, '@herocardgame/shared' pour shared/
    - Monorepo avec workspaces npm pour gérer les dépendances partagées
- Gestion des cartes
    - Images des cartes stockées dans web/public/cards/ (à extraire de z-resources/heroCards_20260424.7z)
    - Composant cards.tsx pour afficher les cartes
    - Vues de debug : /debug/card pour CardViewer, /debug/board pour Match
- Backend Express
    - Sert les fichiers statiques du build web en prod
    - Route catch-all pour SPA (retourne index.html)
    - API simple avec /api/hello pour tests
    - Port 3000 en dev
- Mobile (React Native)
    - Utilise Expo pour le développement
    - Structure similaire au web mais adaptée mobile
</details>


<br>

##
Date de départ : 14 décembre 2025  
[github.com/csaxemard/HeroCardGame](https://github.com/csaxemard/HeroCardGame)  