# Fiche oral — partie Kerouann : modèle, seed, sports

## Vue d'ensemble

Je m'occupe du **socle** de l'application : le modèle de données (les tables), la connexion à la base, les migrations, le seed (les données de départ), et la partie **Sports**, qui affiche pour un sport ses pages et ses athlètes (exigence **F11**). Je suis aussi responsable du README.

| Fichier | Rôle dans le MVC | Ce qu'il fait |
|---|---|---|
| `src/db/schema.js` | **Modèle** | Décrit les 5 tables et leurs relations |
| `src/db/index.js` | Modèle | Ouvre la connexion à la base, partagée par tout le projet |
| `src/db/migrate.js`, `drizzle/` | Modèle | Crée les tables dans `sportheub.db` |
| `src/db/seed.js`, `src/db/data/*.js` | Modèle | Remplit la base au premier lancement |
| `src/controllers/sportsController.js` | **Contrôleur** | Lit la base, gère les erreurs, choisit la vue |
| `src/routes/sports.js` | Routes | Associe chaque URL à une fonction du contrôleur |
| `views/sports/*.hbs` | **Vues** | Produisent le HTML envoyé au navigateur |

## Le trajet d'une requête : ouvrir la page du Tennis

1. Le navigateur demande `GET /sports/4`.
2. `server.js` voit que l'URL commence par `/sports` et passe la main à `routes/sports.js` (`app.use('/sports', sportsRoutes)`).
3. La route `/:id` appelle la fonction `detail` du contrôleur, avec `req.params.id = "4"`.
4. Le contrôleur vérifie l'id, cherche le sport puis ses pages avec Drizzle, et appelle `res.render('sports/detail', { sport, pages })`.
5. Handlebars remplit `detail.hbs` (dans le layout `main.hbs`) et renvoie la page HTML.

## 1. Le modèle : `schema.js`

On décrit les tables **en JavaScript** : Drizzle en déduit le SQL. Pour chaque colonne, la clé (`aLaUne`) est le nom utilisé dans le code, la chaîne (`'a_la_une'`) est le nom de la colonne dans la base.

| Table | Rôle | Particularités |
|---|---|---|
| `sports` | Filtre fixe | `nom` unique ; `type` limité à `collectif` / `individuel` par une contrainte **CHECK** |
| `tags` | Filtre fixe | `nom` unique |
| `pages` | **Entité A** | `titre` unique ; `sportId` → clé étrangère vers `sports` |
| `athletes` | **Entité B** | `sportId` → clé étrangère vers `sports` |
| `page_tags` | Table de liaison | Clé primaire composée (`pageId`, `tagId`) ; `ON DELETE CASCADE` sur `pageId` |

- **Les 2 relations 1-N (D2)** : `pages.sportId` et `athletes.sportId`. Un sport a plusieurs pages et plusieurs athlètes ; une page ou un athlète a un seul sport. La clé étrangère est toujours du côté « plusieurs ».
- **La relation N-N (D3)** : une page a plusieurs tags, un tag concerne plusieurs pages. Impossible de mettre ça dans une seule colonne : on crée une **table de liaison**, `page_tags`, où chaque ligne est un couple (page, tag).
- **Clé primaire composée** : le couple (`pageId`, `tagId`) est unique, donc une page ne peut pas avoir deux fois le même tag.
- **`ON DELETE CASCADE`** : quand on supprime une page, SQLite supprime tout seul ses lignes dans `page_tags`.
- **Booléens et dates** : SQLite n'a ni type booléen ni type date, il stocke des entiers. `mode: 'boolean'` et `mode: 'timestamp'` demandent à Drizzle de convertir pour nous (on manipule `true`/`false` et des `Date`).
- **Valeurs par défaut** : `fiabilite` vaut `'non_verifie'`, `officielle` et `aLaUne` valent `false`, `dateModification` est remplie par SQLite (`unixepoch()`, la date actuelle).

## 2. La connexion : `index.js`

- `new Database('sportheub.db')` ouvre le fichier de base (ou le crée). Le chemin est relatif au dossier d'où on lance la commande : toujours la racine du projet.
- `sqlite.pragma('foreign_keys = ON')` : **SQLite n'applique pas les clés étrangères par défaut**. Sans cette ligne, le `ON DELETE CASCADE` ne ferait rien, et on pourrait créer une page avec un `sportId` qui n'existe pas.
- `export const db = drizzle(sqlite)` : l'objet `db` que tous les contrôleurs importent pour faire leurs requêtes.
- `sqlite.function('alpha', …)` déclare une fonction SQL maison qui met le texte en minuscules et retire les accents (`normalize('NFD')` sépare la lettre de son accent, puis on supprime les accents). `export const alpha = (colonne) => sql\`alpha(${colonne})\`` permet d'écrire `.orderBy(alpha(pages.titre))` dans les contrôleurs : sans elle, SQLite classerait « Tour » avant « basketball » et « Légendes » après « Les règles » (N3).

## 3. Les migrations

- `npm run db:generate` compare `schema.js` à la dernière migration et écrit le SQL correspondant dans `drizzle/`. On l'a lancé une fois : `drizzle/0000_creation_tables.sql` contient les `CREATE TABLE`.
- `npm run db:migrate` (`migrate.js`) applique ces fichiers sur `sportheub.db`. Il crée la base si elle n'existe pas, et ne fait rien si elle est déjà à jour.
- Le dossier `drizzle/` est **commité** (c'est l'historique de la base) ; le fichier `sportheub.db` ne l'est **pas** (`*.db` dans `.gitignore`) : le sujet impose qu'il soit créé par les commandes d'installation.

## 3 bis. L'installation : `.npmrc`

`better-sqlite3` contient un fichier `binding.gyp`. Dans ce cas, npm lance automatiquement une compilation (`node-gyp rebuild`) pendant `npm install`, qui a besoin de Python et d'un compilateur C++. Or la bibliothèque contient déjà sa version compilée pour chaque système (`prebuilds/win32-x64.node`, `linux-x64.node`…) et c'est elle qu'elle charge. Le fichier `.npmrc` à la racine contient `ignore-scripts=true` : npm ne lance plus cette compilation inutile, et l'installation marche sur n'importe quelle machine, même sans Python.

## 4. Le seed : `seed.js` et `data/`

`npm run setup` lance les migrations, puis le seed. Les données sont dans `src/db/data/` : chacun a écrit les siennes dans `pages.js` et `athletes.js`. Le sport et les tags y sont écrits **par leur nom** (`sport: 'Tennis'`, `tags: ['Records', 'Insolite']`).

1. **Pas de doublons** : on lit la table `sports`. Si elle contient déjà des lignes, la base a déjà été remplie, et `process.exit(0)` arrête le script (`0` = fin normale, donc `npm run setup` continue sans erreur).
2. **Transaction** : tout est inséré dans `db.transaction((tx) => { ... })`. C'est « tout ou rien » : si une seule insertion échoue, toutes sont annulées. Sans ça, une erreur au milieu laisserait une base à moitié remplie, et le test « pas de doublons » empêcherait de la compléter.
3. **Des noms aux id** : les id sont choisis par SQLite au moment de l'insertion, on ne peut pas les écrire à l'avance. `returning()` renvoie les sports et les tags créés avec leur id ; on construit un dictionnaire `idSport['Tennis'] = 4`, puis on s'en sert pour remplir `sportId`.
4. **Relation N-N** : pour chaque page, on l'insère, on récupère son id, puis on ajoute une ligne dans `page_tags` pour chacun de ses tags.
5. **Valeurs automatiques** : toutes les fiches du seed reçoivent `fiabilite: 'verifie'` et `officielle` / `officiel: true`.

**Pourquoi `.all()` et `.run()` dans la transaction, et pas `await` ?** Avec `better-sqlite3`, une transaction est **synchrone** : la fonction passée à `db.transaction` ne peut pas être `async`. On termine donc chaque requête par `.all()` (exécute et renvoie les lignes) ou `.run()` (exécute sans rien renvoyer). Partout ailleurs, on utilise `await`, comme dans le cours.

**Contenu actuel** : 6 sports, 8 tags, 6 pages, 6 athlètes (au moins 5 par entité, D4). Mes données : les pages « Le Grand Chelem », « Le match le plus long de l'histoire » (à la une) et « Les combinaisons interdites depuis 2010 » ; les athlètes Rafael Nadal, Serena Williams et Léon Marchand (à la une).

## 5. Les sports : contrôleur, routes, vues (F11)

| URL | Fonction | Ce qu'elle affiche |
|---|---|---|
| `GET /sports` | `liste` | Tous les sports, triés par nom (N3) |
| `GET /sports/:id` | `detail` | Le sport et **ses pages** (relation Sport → Pages) |
| `GET /sports/:id/athletes` | `athletesDuSport` | Le sport et **ses athlètes** (relation Sport → Athlètes) |

F11 demande une page par relation 1-N : nous en avons deux, donc deux pages.

**`detail`, étape par étape :**
1. `Number(req.params.id)` : l'id arrive de l'URL sous forme de texte (`"4"`), on le convertit en nombre.
2. Si ce n'est pas un nombre entier (`/sports/abc`), on répond **400**.
3. `const [sport] = await db.select().from(sports).where(eq(sports.id, id))` : `db.select()` renvoie toujours un **tableau**. Les crochets récupèrent son premier élément, ou `undefined` si le tableau est vide.
4. Si `sport` est `undefined` (`/sports/9999`), on répond **404**.
5. On cherche les pages dont `sportId` vaut cet id (`where(eq(pages.sportId, id))`), triées par titre (`orderBy(alpha(pages.titre))`).
6. `res.render('sports/detail', { sport, pages })` affiche la vue.

**Pourquoi `return` devant `res.status(...)` ?** Pour arrêter la fonction. Sans lui, le code continuerait jusqu'au `res.render` final, et Express essaierait de répondre deux fois à la même requête (erreur « headers already sent »).

**Routes** : `routes/sports.js` ne contient aucune logique, seulement `router.get('/:id', sportsController.detail)`, etc. Comme le routeur est monté sur `/sports` dans `server.js`, `'/'` correspond à `/sports`.

**Vues** : `liste.hbs` affiche une carte par sport avec un lien vers `/sports/{{id}}` (N2). `detail.hbs` réutilise le partial de Shahine `{{> carte-page page=this}}` pour chaque page, et propose un lien vers les athlètes du sport. `athletes.hbs` fait pareil avec `{{> carte-athlete athlete=this}}`.

## Questions probables à l'oral

| Question | Réponse courte |
|---|---|
| Quelles sont vos entités ? | Sport, Tag, Page (A) et Athlète (B). `page_tags` est une table technique |
| Où sont les relations 1-N ? | `pages.sport_id` et `athletes.sport_id` : la clé étrangère est du côté « plusieurs » |
| Comment fait-on une relation N-N ? | Avec une table de liaison, `page_tags` : une ligne = un couple (page, tag) |
| À quoi sert la clé primaire composée ? | À empêcher qu'une page ait deux fois le même tag |
| À quoi sert `PRAGMA foreign_keys = ON` ? | SQLite ignore les clés étrangères par défaut ; sans ça, pas de CASCADE ni de contrôle |
| Que fait `ON DELETE CASCADE` ? | Supprimer une page supprime ses liens dans `page_tags` |
| Comment garantir le type d'un sport ? | Contrainte CHECK : la base refuse tout sauf `collectif` / `individuel` |
| À quoi sert le fichier `.npmrc` ? | Il empêche npm de recompiler better-sqlite3 (besoin de Python) : la version déjà compilée est utilisée |
| Pourquoi la base n'est pas dans git ? | Elle est créée par `npm run setup` (migrations + seed), comme l'exige le sujet |
| Comment le seed évite les doublons ? | Si la table `sports` n'est pas vide, il s'arrête |
| Pourquoi une transaction ? | Tout ou rien : pas de base à moitié remplie si une insertion échoue |
| Pourquoi écrire le nom du sport et pas son id ? | Les id sont choisis par SQLite à l'insertion ; le seed traduit nom → id |
| `.all()`, `.run()` ou `await` ? | Dans la transaction synchrone de better-sqlite3 : `.all()` / `.run()` ; ailleurs : `await` |
| Pourquoi `const [sport] = …` ? | `select()` renvoie un tableau ; on prend le premier élément, `undefined` s'il n'y en a pas |
| `/sports/abc` ? `/sports/9999` ? | `abc` n'est pas un nombre → 400 ; `9999` n'existe pas → 404 |
| Comment est triée la liste des athlètes d'un sport ? | `orderBy(alpha(athletes.nom), alpha(athletes.prenom))` : par nom, puis prénom (N3) |
| Pourquoi `alpha()` et pas `asc()` ? | SQLite trie par code de caractère : majuscules avant minuscules, accents après « z ». `alpha()`, déclarée dans `db/index.js`, compare en minuscules et sans accents |
