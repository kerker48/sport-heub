# Guide du code de Sport"heub

Un résumé court de chaque partie du projet, pour que chacun puisse lire et expliquer n'importe quel fichier à l'oral. Pour le détail d'une partie, voir la fiche de son auteur dans `docs/`.

---

## 1. Lancer le projet

```bash
npm install        # installe les dépendances
npm run setup      # crée la base (migrations) puis la remplit (seed)
npm start          # démarre le serveur sur http://localhost:3000
```

- `npm run dev` : comme `npm start`, mais redémarre tout seul à chaque modification (`node --watch`).
- `npm run db:generate` : à lancer après toute modification de `schema.js`, pour générer une nouvelle migration.
- **`.npmrc`** (`ignore-scripts=true`) : empêche npm de recompiler `better-sqlite3`, qui contient déjà sa version compilée pour Windows, macOS et Linux. Sans ce fichier, l'installation échoue sur une machine sans Python.
- **`sportheub.db` n'est pas dans git** : la base est recréée par `npm run setup`. Pour repartir de zéro, il suffit de supprimer ce fichier et de relancer `setup`.

## 2. L'architecture MVC

| Dossier | Rôle | Règle |
|---|---|---|
| `src/db/` | **Modèle** : tables, connexion, migrations, seed | Seul Kerouann modifie `schema.js` |
| `src/routes/` | Associe une URL à une fonction du contrôleur | **Aucune logique** |
| `src/controllers/` | Lit la requête, interroge la base, gère les erreurs, choisit la vue | Toute la logique est ici |
| `views/` | **Vues** Handlebars : produisent le HTML | Pas de requête à la base |
| `public/` | Fichiers servis tels quels (CSS) | `public/css/style.css` → `/css/style.css` |

**Trajet d'une requête**, ex. `GET /sports/4` :
1. `server.js` voit `/sports` et passe la main à `routes/sports.js`.
2. La route `/:id` appelle `sportsController.detail` avec `req.params.id = "4"`.
3. Le contrôleur vérifie l'id, interroge la base avec Drizzle, puis appelle `res.render('sports/detail', { ... })`.
4. Handlebars remplit la vue, la place dans le layout `main.hbs` et renvoie la page HTML.

## 3. Le modèle de données (`src/db/schema.js`)

| Table | Rôle | À retenir |
|---|---|---|
| `sports` | Filtre fixe | `nom` unique ; `type` = `collectif` ou `individuel` (contrainte CHECK) |
| `tags` | Filtre fixe | `nom` unique |
| `pages` | **Entité A** | `titre` unique ; `sportId` → `sports` |
| `athletes` | **Entité B** | `sportId` → `sports` |
| `page_tags` | Liaison N-N | clé primaire (`pageId`, `tagId`) ; `ON DELETE CASCADE` sur `pageId` |

- **Relations 1-N** : Sport → Pages et Sport → Athlètes. La clé étrangère (`sport_id`) est toujours du côté « plusieurs ».
- **Relation N-N** : Page ↔ Tag, via la table `page_tags` (une ligne = un couple page/tag).
- Dans le code, on écrit `aLaUne` ; dans la base, la colonne s'appelle `a_la_une`. Drizzle fait la correspondance.
- SQLite n'a ni booléen ni date : `mode: 'boolean'` et `mode: 'timestamp'` font la conversion pour nous.

## 4. Base de données : connexion, migrations, seed

- **`index.js`** ouvre `sportheub.db` et exporte `db`, utilisé par tous les contrôleurs. La ligne `PRAGMA foreign_keys = ON` active les clés étrangères, que SQLite ignore par défaut (sans elle, pas de CASCADE).
- **`migrate.js`** applique les fichiers SQL du dossier `drizzle/`, générés depuis le schéma.
- **`seed.js`** remplit la base au premier lancement avec les données de `src/db/data/` :
  - **pas de doublons** : si la table `sports` n'est pas vide, il ne fait rien ;
  - **transaction** : tout est inséré, ou rien si une insertion échoue ;
  - dans les données, le sport et les tags sont écrits **par leur nom**. Le seed retrouve leur id, puisque les id ne sont connus qu'après l'insertion ;
  - toutes les fiches du seed sont « vérifiées » et « officielles ».

## 5. Le serveur (`src/server.js`)

Dans l'ordre :
1. **Handlebars** : extension `.hbs`, layout `main`, dossiers `layouts/` et `partials/`, et les helpers.
2. **Middlewares** : `express.urlencoded` range les champs des formulaires dans `req.body` ; `express.static` sert `public/`.
3. **Routes** : `app.use('/sports', sportsRoutes)` confie toutes les URL `/sports…` à `routes/sports.js`.
4. **404** : si aucune route n'a répondu, l'URL n'existe pas.
5. **500** : middleware à **4 paramètres** `(err, req, res, next)`. Il reçoit toute erreur, l'affiche dans la console et montre `erreurs/500` à l'utilisateur. Il doit toujours être placé en dernier.

Avec Express 5, une erreur dans une fonction `async` part toute seule vers le middleware 500. Il n'y a donc pas besoin de `try`/`catch` dans les contrôleurs.

## 6. Vues communes : layout, partials, helpers

- **`layouts/main.hbs`** : le squelette HTML commun. `{{> nav}}` insère la navigation (N1), et `{{{body}}}` est remplacé par la vue demandée (triple accolades : on insère du HTML déjà construit).
- **Partials** (`views/partials/`), utilisés avec `{{> nom}}` :
  - `nav` : la navigation principale ;
  - `carte-page` et `carte-athlete` : la carte cliquable d'un élément dans une liste (N2). Utilisation : `{{> carte-page page=this}}` ;
  - `badge-fiabilite` : affiche « ✔ Vérifié », « ? Non vérifié » ou « ⚠ Fake » ;
  - `badge-officielle` : affiche « Officiel » si la fiche vient du seed ;
  - `confirmation` : la boîte « Supprimer ? » dans le style du site, ouverte par `public/js/confirmation.js` pour tout formulaire qui a un attribut `data-confirmer` (elle remplace `confirm()`, dont la fenêtre native ne peut pas être stylée).
- **Helpers** (`src/helpers.js`), des fonctions utilisables dans les vues :
  - `eq a b` : vrai si a = b, par exemple pour présélectionner un sport. Il compare en texte, car les valeurs venues d'un formulaire sont des chaînes (`"3"`) ;
  - `includes liste valeur` : vrai si la liste contient la valeur, par exemple pour cocher les tags d'une page ;
  - `formatDate date` : affiche une date au format français.
- Handlebars **échappe** le texte : un `<script>` écrit dans une biographie s'affiche comme du texte, il ne s'exécute pas.

## 7. Les fonctionnalités

| URL | Contrôleur | Ce qu'elle fait | Exigence |
|---|---|---|---|
| `GET /` | `homeController.accueil` | Pages et athlètes où `aLaUne = true` | F13 |
| `GET /tags` | `tagsController.liste` | Tous les tags, triés par nom | N2, N3 |
| `GET /tags/:id` | `tagsController.detail` | Le tag et ses pages, via une jointure sur `page_tags` | F12 |
| `GET /sports` | `sportsController.liste` | Tous les sports, triés par nom | N2, N3 |
| `GET /sports/:id` | `sportsController.detail` | Le sport et ses pages | F11 |
| `GET /sports/:id/athletes` | `sportsController.athletesDuSport` | Le sport et ses athlètes | F11 |
| `GET /athletes` | `athletesController.liste` | Tous les athlètes, triés par nom puis prénom, avec leur sport (jointure) | F7 |
| `GET /athletes/:id` | `athletesController.detail` | La fiche d'un athlète et son sport | F8 |
| `GET /athletes/nouveau`, `POST /athletes` | `athletesController.nouveau` / `creer` | Formulaire vide, puis création (validation, 400 si invalide) | F6 |
| `GET/POST /athletes/:id/modifier` | `formulaireModifier` / `modifier` | Formulaire prérempli, puis modification (`officiel` passe à `false`) | F9 |
| `POST /athletes/:id/supprimer` | `athletesController.supprimer` | Suppression (404 si `changes` vaut 0) | F10 |
| `POST /athletes/:id/une` | `athletesController.basculerUne` | Met ou retire de la une (`!aLaUne`) | F14 |
| `GET /pages` | `pagesController.liste` | Toutes les pages, triées par titre, avec leur sport | F2 |
| `GET /pages/nouvelle`, `POST /pages` | `formulaireCreation` / `creer` | Formulaire vide, puis création de la page et de ses tags (transaction) | F1, F12 |
| `GET /pages/:id` | `pagesController.detail` | La page, son sport et ses tags (jointure sur `page_tags`) | F3, F12 |
| `GET/POST /pages/:id/modifier` | `formulaireModification` / `modifier` | Formulaire prérempli (tags cochés), puis modification : les liens `page_tags` sont supprimés puis réinsérés | F4, F12 |
| `POST /pages/:id/supprimer` | `pagesController.supprimer` | Suppression ; ses liens partent avec `ON DELETE CASCADE` | F5 |
| `POST /pages/:id/une` | `pagesController.basculerUne` | Met ou retire de la une | F14 |

**Le même schéma dans tous les contrôleurs de détail :**
1. `const id = Number(req.params.id)` : l'id de l'URL est du texte, on le convertit en nombre.
2. Si ce n'est pas un entier (`/sports/abc`), on répond **400**.
3. On cherche l'élément. S'il n'existe pas (`/sports/9999`), on répond **404**.
4. Sinon, on fait `res.render(...)`.

Il y a toujours un `return` devant `res.status(...)` : il arrête la fonction. Sans lui, Express essaierait de répondre deux fois (« headers already sent »).

## 8. Deux façons d'écrire une requête Drizzle

Les deux fonctionnent avec `better-sqlite3`, et on les trouve toutes les deux dans le projet :

| Style | Plusieurs lignes | Une seule ligne | Où |
|---|---|---|---|
| Comme le cours (`await`) | `const liste = await db.select().from(sports);` | `const [sport] = await db.select()...where(...);` | accueil, tags, sports |
| Synchrone | `db.select().from(athletes)....all();` | `db.select()....where(...).get();` | athlètes, seed |

- `select()` renvoie toujours un **tableau**. `const [x] = …` prend son premier élément, et `.get()` fait pareil. Dans les deux cas, on obtient `undefined` si rien ne correspond.
- Dans le **seed**, la transaction de `better-sqlite3` est synchrone : on y utilise obligatoirement `.all()` et `.run()`, sans `await`.

## 9. Pièges à connaître (questions d'oral fréquentes)

- **Ordre des routes** : `/nouveau` doit être déclarée **avant** `/:id`. Sinon, Express prend « nouveau » pour un id.
- **Modifier la base = POST**, jamais un lien (GET). C'est pourquoi les boutons Supprimer et À la une sont des petits `<form method="POST">`.
- **Après un POST réussi → `res.redirect(...)`**. Si on recharge la page, le formulaire n'est pas renvoyé une deuxième fois.
- **Formulaire invalide → status 400**, et on réaffiche le formulaire avec les messages d'erreur et ce que l'utilisateur avait tapé.
- **Cases à cocher des tags** : une seule case cochée arrive en **chaîne**, plusieurs en **tableau**. Il faut toujours normaliser en tableau avant de l'utiliser.
- **Validation côté serveur** même si le HTML a `required`, car `required` se contourne facilement. Sans validation, un champ vide ferait planter l'insertion (erreur 500, exigence N4).
- **Tri (N3)** : `orderBy(alpha(...))` dans chaque requête de liste. SQLite trie par code de caractère (majuscules avant minuscules, accents après « z ») : la fonction SQL `alpha()`, déclarée dans `src/db/index.js`, compare le texte en minuscules et sans accents. Résultat : un vrai ordre alphabétique.
