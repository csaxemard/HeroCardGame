# Hero Card Game
v0.3.27



## Concept
Cette application web adapte au format numérique le jeu de cartes [Hero Card Game](https://www.instagram.com/hero_cardgame/), créé par Gricha Saxemard.  
- Site web : [herocardgame.fr.eu.org](https://herocardgame.fr.eu.org)


<br>



<details><summary><h2 style="display: inline-block; width: 90%;">Détails techniques</h2></summary>

### Tech stack

- Back end : Express.js
- Front end : React
    - Modules :
    - Motion
    - React router
    - Styled components
- Outils dev : Typescript

### Architecture de fichiers
- Ce projet est une monorepo comprenant 4 workspaces
```js
HeroCardGame/
    herocardgame-web-static/    // Sortie statique pour le site web, hébergé sur cloudflare, clone de github.com/csaxemard/HeroCardGame-web-static/
    packages/       // Workspaces principaux
        back/           // Backend (Express) (unused)
            src/
        web/            // Frontend web (React)
            public/        // Assets statiques
                _redirects         // Permet de renvoyer au site quand on rafraichit la page, au lieu de erreur 404 (à cause de react router)
            src/
                Components/        // Contient les composants réutilisables. Chaque composant peut avoir une classe à son nom
                Core/              // Contient les scripts ts non composants, qui définissent les fonctionnalités clés de l'application
                Layouts/           // Contient les composants raccourcis pour la disposition des éléments dans une View
                types/             // Contient les fichiers .d.ts qui définissent les types TypeScript
                Views/             // Contient les composants qui remplissent une page entière
                App.tsx            // Composant racine
                App.css            // Chaque composant peut avoir son double en css, ici c'est le css global de l'App. 
                AppContext.tsx     // Contexte React passé à tous les composants. Contient l'état mutable de l'app (eg: thème actuel), et des utilitaires (eg: setPageTitle)
                main.tsx           // Point d'entrée wrapper des composants React
                router.tsx         // Définit les routes web de react-router
                themes.ts          // Définit les variables css pour les couleurs du site, et la gestion du thème
            index.html         // Point d'entrée de l'app react. Appelle src/main.tsx
        mobile/            // Frontend mobile (React Native) (unused)
            src/
    shared/       // Eléments partagés entre workspaces (unused)
    z-resources/
```

### Liens techniques
- Dépôt Github monorepo : [github.com/csaxemard/HeroCardGame](https://github.com/csaxemard/HeroCardGame)
- Dépôt Github site web statique : [github.com/csaxemard/HeroCardGame-web-static](https://github.com/csaxemard/HeroCardGame-web-static)
- Site web : [herocardgame.fr.eu.org](https://herocardgame.fr.eu.org)
- Site statique cloudflare : [herocardgame.pages.dev](https://herocardgame.pages.dev/)

</details>



<br>



<details><summary><h2 style="display: inline-block; width: 90%;">Contribuer</h2></summary>

### Démarrer
- `git clone https://github.com/csaxemard/HeroCardGame`
- `cd ./HeroCardGame`
- `npm i`
- (Me demander les z-resources qui sont gitignored si besoin)

### Commandes
```plaintext
npm run dev:back       ->   start http://localhost:3000 && tsx watch src/index.ts
npm run build:back     ->   tsc
npm run start:back     ->   node dist/index.js
npm run dev:web        ->   vite
npm run devHost:web    ->   vite --host
npm run build:web      ->   tsc && vite build
npm run dev:mobile     ->   expo start
npm run build:mobile   ->   expo build
npm run build:shared   ->   tsc
```

### Instructions de commit
- Commenter les options de devtools et options de debug
- Incrémenter le numéro de version dans README.md et App.tsx
- Vérifier tous les changements de fichiers, lancer le projet pour voir si rien n'a été oublié
- `cd HeroCardGame` (racine du projet)
- `npm run build:web`
- `robocopy ./packages/web/dist ./herocardgame-web-static /mir /XD ".git"`
    - (Supprime le contenu de `./herocardgame-web-static` (sauf .git), le remplace par `./packages/web/dist`)
- `start http://localhost:3000 && npx serve ./herocardgame-web-static`
    - (Lance à partir du dossier prod pour tester une dernière fois)
- `git commit -m "(ModuleConcerné) Message. vX.Y.Z" && git pull && git push`
- `cd ./herocardgame-web-static`
- `git commit -m "vX.Y.Z" && git pull && git push` (le déploiement cloudflare est mis à jour automatiquement)

### Fonctionnements techniques divers
- (web) Chaque composant peut commencer par une div.ComponentName, (main si View) pour le différencier des autres dans le css main.ComponentName
- (web) Le Context React passe AppContext à tous les composants. Il Contient l'état mutable comme le thème actuel, et des utilitaires comme setPageTitle
- (web) Thèmes : Les couleurs pour les thèmes sont définies dans web/src/themes.ts
    - Variables CSS injectées dynamiquement dans le head via loadThemesStyles() appelée dans main.tsx
    - Le thème est stocké dans localStorage, appliqué sur #app avec une classe ("dark" pour le thème sombre)
- (web/styles)
    - z-index les Composants ont leur z-index si besoin : Header 1000, Match CardContainer 50-100, Modals 300-350
- (back) Routes : web: routes.tsx contient les routes web, il exporte le router et elles sont acccessibles avec router.routes
    - back:server.ts a une route catch all qui redirige vers web. Il sert aussi les fichiers statics de web/dist   (old)
- (back) (old) Sert les fichiers statiques du build web en prod
    - Route catch-all pour SPA (retourne index.html)
    - API simple avec /api/hello pour tests AJAX
    - Port 3000 en dev

- (shared) Le workspace shared n'a pas besoin d'être compilé, ses fichiers sont importés tels quels par les autres packages
- (config) On a Vite pour le build du web avec alias '@' pour web/src/, et '@herocardgame/shared' pour shared/
    - Le projet est une monorepo avec des workspaces npm pour gérer les dépendances partagées




</details>



<br>



<!-- ## Backlog -->
<details><summary><h2 style="display: inline-block; width: 90%;">Liste de tâches</h2></summary>


### Tâches en cours
- Interactions Battle P1 : 
<!-- - On cardcontainer hover, in battle phase, if canAttack (not hasAttacked and canFightCategories), add a border to card -->
<!-- - Drag and drop de la carte attaquante à la carte à attaquer pour lancer l'attaque -->
<!-- - Icone sur les cartes attaquables quand on hover une carte qui peut attaquer -->
<!-- - Icone qui indique qu'une carte à déjà attaqué si on la hover  -->
<!-- - Interactions Battle P1 : Ajoute un trait rouge quand on drag -->
<!-- - (BoardContainer) Ajoute icone invocation normale restante au lieu de log -->

### Tâches suivantes (mini mvp)

### Tâches futures (mvp)
- (Match) Faire un match simple avec decks prédéfinis
    - Flip : Invoquer spécialement un demi-héros de mon extra-deck
    - Shift : (Me permet de muter un demi-héros du mode combattant vers le mode héros et inversement, une fois par tour)
    - Flip : Poser toutes les cartes que je veux de ma main
    - Flip : Retourner une carte qui n'a pas été invoquée ce tour
    - Invocation : Restreindre en fonction du nombre d'étoiles (étoiles héros + étoiles invoqué <= 10, sinon on peut pas invoquer, seulement poser face cachée)
    - Ajouter effet simple : Combat + ou - atk def (petit mouton)
- Ajouter La page créer son deck
    - D'abord stocker en localStorage pour transporter le deck vers la page de match
    - Puis faire un backend + bdd avec CRUD user
    - Chaque user a une liste de decks, des settings, un pseudo, une photo de profil, une adresse mail, un mot de passe
    - Sauvegarder le deck en bdd user
- (Back) Construire le back end
    - Mettre toutes les cartes dans une base de données au lieu de variables js
    - Serveur dédié
    - MariaDB
    - Captcha / Protections anti bots
    - Mettre un filigrane sur les cartes ?
- (Decks) Ajouter une interface pour gérer ses decks
    - Nécessite la bdd
    - Faire une liste de toutes les cartes en petit à droite, et à gauche la carte sur laquelle on a cliqué
    - Ajouter une option de tri de cartes, par ordre alphabétique, attaque, défense, par famille (ordre alphabétique), par type (eau etc), par role (héros, guerriers, )
    - Et une option de groupement de cartes, par famille, ou toutes mélangées
- (Match) Ajouter liste des contrôles
    - rclick card = card preview, rclick cardpreview = card fullscreen
- (Match) Ajouter un "Comment jouer"

### Tâches futures (QoL, apparence)
- (Gameplay) Peut-être clic au lieu de Rclick pour preview card, et pour le modalChooseCards double clic pour valider ou appui sur le bouton. A tester
- (Style) Ajouter du _style_ au site
    - Demander à Gricha le logo de hero pour le favicon
    - Faire une page d'accueil digne de ce nom
    - Ajouter des animations sympas
    - Anim de mélange du deck
    - Choisir sleeves deck (main deck et extra deck) + Upload custom sleeves
    - Choisir icone de profil
- (Gameplay) Ajouter ctrl z ctrl y et replay, saved in bdd
- (Gameplay) Ajouter un tuto et des decks de structure
    - Et un mode solo
    - Et la liste des règles
- (Settings) Ajouter des settings
    - Option Nombre d'étoiles explicite
- (MatchManager) config: Utiliser Zustand au lieu de mon système d'observer qui force des re-renders
    - C'est une bibliothèque qui fait exactement ça en arrière-plan mais qui le masque avec du sucre syntaxique
- (Card game elements) fix : Card flickering on first rendering (because it waits for correct cardCurrentWidth to be computed).
    - Maybe with css cqw as in Match.css ?
- (Match) style fix : Sur mobile le texte est trop petit, il s'appuie sur le width de mon écran et pas du sien.
- (Match style) fix : Le match log quand il a trop de messages ça fait grandir la taille de match qui dépasse son overflow (il le dépasse de la même taille que headerHeight d'ailleurs)
- (Match) fix: Si un autre modal apparaît alors que modalMatchEnd est ouvert ça le remplace (eg : On abandonne pendant qu'on pioche les 4 premières cartes)
- (Back/User) Connexion rapide via compte google
- (Back/User) Oubli de mot de passe
- (Bak/Security) Sécurité contre spam, contre bruteforce, contre hack compte admin

</details>



<br>



<details><summary><h2 style="display: inline-block; width: 90%;">Notes et réflexions</h2></summary>

- Il faut que j'arrête de faire du refactoring.
    - Tout n'a pas besoin d'être parfait avant de passer à l'étape suivante.
    - Si ça pose problème plus tard je changerai, mais je laisse la décision simple pour l'instant.

- Il faut que j'arrête de voir le projet comme un jeu multijoueur (dans un premier temps)
    - Il faut que je le voie plutôt comme un jeu solo et je ferai les ajustements après, pour rester simple.

<details><summary><h4 style="display: inline-block; width: 90%;">Decks</h4></summary>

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
```ts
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
```
</details>

</details>



<br><br>



Date de départ : 14 décembre 2025  