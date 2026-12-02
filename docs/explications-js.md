# Trace écrite du code JavaScript de Sport"heub

Chaque ligne différente du code, découpée en morceaux, avec la phrase à dire à l'oral et les questions de relance possibles. Le questionnaire interactif reprend ces explications.

## 1. Importer et exporter

Comment un fichier utilise le code d'un autre fichier ou d'un paquet.

```javascript
export const athletesData = [
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `export` | Rend la variable utilisable dans d'autres fichiers (syntaxe ESM). | `seed.js` en a besoin : il la récupère avec `import { athletesData } from './data/athletes.js';`. |
| `const` | Déclare une variable qu'on ne peut pas réaffecter. | Le tableau ne doit jamais être remplacé. Le cours : `const` par défaut, `let` si la valeur change, jamais `var`. |
| `athletesData` | Le nom de la variable, en camelCase. | Le suffixe `Data` évite de confondre ces données avec la table `athletes` du schéma, aussi importée dans `seed.js`. |
| `= [` | Ouvre un tableau, refermé par `];` à la fin du fichier. | Chaque élément est un objet `{ ... }` qui décrit un athlète, donc une ligne de la table. |

> **À l'oral :** « Cette ligne crée un tableau constant, athletesData, et l'exporte pour que le script de seed puisse l'importer. Chaque élément du tableau est un objet qui décrit un athlète. Au premier lancement, le seed parcourt ce tableau et insère une ligne dans la table athletes pour chaque objet. »

- *Quelle différence avec `export default` ?* `export` (nommé) permet d'exporter plusieurs choses, importées avec des accolades. `export default` exporte une seule chose par fichier, importée sans accolades.
- *Si c'est une constante, comment ajoute-t-on des athlètes ?* `const` empêche seulement de remplacer le tableau. On peut écrire plus d'objets dedans, et les athlètes créés par les utilisateurs vont dans la base, pas dans ce tableau.

```javascript
import { Router } from 'express';
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `import` | Récupère quelque chose qu'un autre module a exporté. | On a besoin de la fonction `Router` pour créer le routeur. |
| `{ Router }` | Import nommé : on prend seulement `Router`, avec son nom exact. | Express exporte beaucoup de choses ; les accolades choisissent celle qu'on veut. |
| `from 'express'` | Le module d'où vient l'import. Sans `./`, c'est un paquet. | Node le cherche dans `node_modules`, rempli par `npm install`. |

> **À l'oral :** « On importe la fonction Router du paquet Express. Les accolades indiquent un import nommé : on ne prend que Router. Comme le chemin ne commence pas par ./, Node va chercher le paquet dans node_modules. »

- *Pourquoi pas de `./` devant `express` ?* `./` désigne un fichier du projet. Sans, c'est un paquet installé par npm, rangé dans `node_modules`.

```javascript
import homeRoutes from './routes/home.js';
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `homeRoutes` | Import par défaut : pas d'accolades, et le nom est choisi par celui qui importe. | Le fichier `home.js` se termine par `export default router;` : ici, on l'appelle `homeRoutes`. |
| `'./routes/home.js'` | Chemin relatif au fichier courant (`src/server.js`). | `./` = le même dossier. En ESM, l'extension `.js` est obligatoire. |

> **À l'oral :** « On importe l'export par défaut du fichier routes/home.js, c'est-à-dire son routeur, et on le nomme homeRoutes. Comme c'est un export par défaut, il n'y a pas d'accolades et le nom est libre. Même principe pour import express from 'express'. »

- *Pourquoi `homeRoutes` alors que le fichier exporte `router` ?* Avec un export par défaut, c'est l'importeur qui choisit le nom. On écrit `homeRoutes` pour savoir de quel routeur il s'agit.

```javascript
import * as controller from '../controllers/athletesController.js';
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `* as controller` | Importe tout ce que le fichier exporte, regroupé dans un objet nommé `controller`. | On appelle ensuite `controller.liste`, `controller.detail`… sans tout lister à la main. |
| `'../controllers/…'` | `../` remonte d'un dossier. | On est dans `src/routes/` : `../` ramène dans `src/`, puis on descend dans `controllers/`. |

> **À l'oral :** « On importe toutes les fonctions exportées par le contrôleur des athlètes, rangées dans un objet controller. Les routes peuvent ainsi écrire controller.liste ou controller.detail. Même principe pour import * as helpers, qui donne l'objet des helpers à Handlebars. »

- *Et `import * as helpers from './helpers.js'` ?* Même chose : on obtient un objet `{ eq, includes, formatDate }`, qu'on passe à Handlebars pour l'utiliser dans les vues.

```javascript
import path from 'node:path';
import { fileURLToPath } from 'node:url';
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `node:` | Préfixe des modules intégrés à Node.js. | Ils ne sont pas installés par npm : ils font partie de Node. |
| `path` | Outils pour manipuler les chemins de fichiers. | On s'en sert pour `path.join` et `path.dirname`. |
| `fileURLToPath` | Convertit une URL `file:///…` en chemin classique. | Sert à recréer `__filename` en ESM (voir partie 3). |

> **À l'oral :** « Ce sont deux modules intégrés à Node, reconnaissables au préfixe node:. path sert à assembler des chemins de dossiers, et fileURLToPath convertit l'adresse du fichier en chemin, pour recréer __dirname. »

- *Faut-il les installer avec npm ?* Non : ils font partie de Node.js, d'où le préfixe `node:`.

```javascript
export default router;
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `export default` | Export par défaut : une seule valeur principale par fichier. | Le fichier de routes n'a qu'une chose à fournir : son routeur. |
| `router` | La variable exportée. | `server.js` la récupère avec `import athletesRoutes from './routes/athletes.js';`. |

> **À l'oral :** « Cette ligne exporte le routeur comme valeur par défaut du fichier, pour que server.js puisse l'importer sans accolades et le brancher avec app.use. »

- *Combien de `export default` par fichier ?* Un seul. Pour exporter plusieurs choses, on utilise des exports nommés.

```javascript
export function eq(a, b) {
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `export` | Export nommé. | `server.js` récupère tous les helpers avec `import * as helpers`. |
| `function eq` | Déclare une fonction appelée `eq`. | Dans une vue, on l'utilise ainsi : `{{#if (eq a b)}}`. |
| `(a, b)` | Les deux paramètres : les valeurs à comparer. | Ils prennent les valeurs données à l'appel. |

> **À l'oral :** « On déclare et on exporte une fonction eq qui reçoit deux valeurs, a et b. Comme elle est passée à Handlebars, on peut l'appeler dans les vues pour comparer deux valeurs. »

- *Est-ce le même `eq` que celui de Drizzle ?* Non. Le `eq` de Drizzle construit un `WHERE colonne = valeur` en SQL ; celui-ci renvoie vrai ou faux dans une vue.

```javascript
// import pagesRoutes from './routes/pages.js';       // Lucas
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `//` | Commentaire : JavaScript ignore tout ce qui suit sur la ligne. | La ligne est désactivée tant que le fichier de Lucas n'est pas prêt. |
| `// Lucas` | Commentaire de fin de ligne. | Indique qui s'occupe de ce fichier. |

> **À l'oral :** « Cette ligne est en commentaire, donc ignorée. Importer un fichier qui ne contient pas encore de export default ferait planter le démarrage du serveur : on la réactivera quand les routes des pages seront écrites. »

- *Que se passerait-il si on l'activait trop tôt ?* Le serveur refuserait de démarrer : il ne trouverait pas d'export par défaut dans `routes/pages.js`.

## 2. Le routeur

Les fichiers de src/routes/ : quelle URL appelle quelle fonction.

```javascript
const router = Router();
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `Router()` | Appelle la fonction importée d'Express, qui crée un mini-routeur. | Un objet qui va contenir la liste des routes des athlètes. |
| `const router =` | Range ce routeur dans une constante. | On lui ajoute ensuite les routes, puis on l'exporte. |

> **À l'oral :** « On crée un mini-routeur Express. C'est un objet qui regroupe toutes les routes d'une ressource. On y ajoute nos URL, puis on l'exporte pour le brancher dans server.js. »

- *Pourquoi ne pas tout écrire dans `server.js` ?* Avec un routeur par ressource, chaque fichier reste court et chacun travaille dans le sien.

```javascript
router.get('/', controller.liste);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `router.get` | Enregistre une route pour la méthode HTTP GET (afficher une page). | Ouvrir un lien ou taper l'adresse fait une requête GET. |
| `'/'` | Le chemin, relatif au point de montage du routeur. | Le routeur est monté sur `/athletes` : `'/'` correspond donc à `/athletes`. |
| `controller.liste` | La fonction à appeler, sans parenthèses. | On la donne à Express, qui l'appellera lui-même avec `req` et `res` quand la requête arrivera. |

> **À l'oral :** « On dit au routeur : quand une requête GET arrive sur /athletes, appelle la fonction liste du contrôleur. On passe la fonction sans parenthèses, car c'est Express qui l'exécutera au moment de la requête. »

- *Pourquoi pas `controller.liste()` ?* Avec les parenthèses, la fonction s'exécuterait tout de suite, au démarrage, sans requête. On veut seulement la donner à Express.

```javascript
router.get('/:id', controller.detail);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `:id` | Paramètre de route : il accepte n'importe quelle valeur à cet endroit. | `/athletes/1`, `/athletes/42` ou `/athletes/abc` arrivent tous ici. |
| `req.params.id` | Là où Express range la valeur, toujours sous forme de texte. | Le contrôleur la convertit en nombre avec `Number(...)`. |

> **À l'oral :** « Le :id est un paramètre : Express accepte n'importe quelle valeur à cet endroit de l'URL et la range dans req.params.id. Attention à l'ordre : /nouveau doit être déclarée avant, sinon Express prendrait « nouveau » pour un id. »

- *Pourquoi `/nouveau` avant `/:id` ?* Express teste les routes dans l'ordre. Si `/:id` vient d'abord, il capte `/nouveau` et l'id vaut « nouveau » : erreur 400.

```javascript
router.post('/:id/supprimer', controller.supprimer);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `router.post` | Route pour la méthode POST, celle des formulaires qui modifient la base. | Supprimer change la base : jamais un simple lien (GET). |
| Même URL, autre méthode | `router.get('/')` et `router.post('/')` sont deux routes différentes. | Express les distingue par la méthode HTTP. |

> **À l'oral :** « On enregistre une route POST : le bouton Supprimer est un petit formulaire qui envoie un POST. Une action qui modifie la base ne doit jamais passer par un GET, qu'un navigateur ou un robot pourrait déclencher en préchargeant les liens. »

- *Pourquoi un formulaire et pas un lien pour supprimer ?* Un lien envoie un GET, qui doit seulement lire. Une suppression doit passer par un POST.

## 3. La configuration du serveur

Les lignes de src/server.js, dans l'ordre où elles s'exécutent.

```javascript
const __filename = fileURLToPath(import.meta.url);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `import.meta.url` | L'adresse du fichier courant, sous la forme `file:///C:/…/src/server.js`. | En ESM, c'est le seul moyen de savoir où se trouve le fichier. |
| `fileURLToPath(...)` | Convertit cette URL en chemin classique. | On obtient `C:\…\src\server.js`. |
| `__filename` | Le chemin complet du fichier. | En CommonJS (le cours), cette variable existe déjà ; en ESM, on la recrée. |

> **À l'oral :** « En modules ESM, les variables __filename et __dirname n'existent pas. On les recrée : import.meta.url donne l'adresse du fichier, et fileURLToPath la convertit en chemin classique. »

- *Pourquoi le cours n'a pas cette ligne ?* Le cours utilise CommonJS (`require`), où `__dirname` existe déjà. Nous utilisons ESM (`import`).

```javascript
const __dirname = path.dirname(__filename);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `path.dirname(...)` | Garde seulement le dossier d'un chemin. | De `…/src/server.js`, on garde `…/src`. |

> **À l'oral :** « dirname enlève le nom du fichier et garde son dossier, src. On s'en sert ensuite pour construire les chemins vers public et views. »

- *Pourquoi ne pas écrire le chemin en dur ?* Le projet doit marcher sur toutes les machines, quel que soit l'endroit où il est cloné.

```javascript
const app = express();
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `express()` | Crée l'application Express : le serveur web. | Tout le reste se configure sur cet objet `app`. |

> **À l'oral :** « On crée l'application Express. C'est l'objet app sur lequel on branche les middlewares, le moteur de vues et les routes, avant de le démarrer avec listen. »

```javascript
const PORT = 3000;
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `PORT` | Le numéro de port où le serveur écoute. | L'application répond sur `http://localhost:3000`. |
| Majuscules | Convention pour une constante de configuration. | On la repère au premier coup d'œil. |

> **À l'oral :** « On fixe le port à 3000 : c'est l'adresse indiquée dans le README, http://localhost:3000. »

```javascript
app.use(express.urlencoded({ extended: true }));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `app.use(...)` | Ajoute un middleware : une fonction exécutée sur chaque requête, avant les routes. | Ici, pour préparer les données des formulaires. |
| `express.urlencoded` | Lit le corps d'une requête POST de formulaire (`nom=Dupont&prenom=Antoine`). | Il range les champs dans `req.body`. Sans lui, `req.body` serait vide. |
| `extended: true` | Accepte aussi les tableaux et les objets. | Utile pour plusieurs cases à cocher portant le même nom (les tags). |

> **À l'oral :** « Ce middleware lit les données envoyées par les formulaires et les range dans req.body. Sans lui, les contrôleurs ne pourraient pas lire ce que l'utilisateur a tapé. »

- *Que vaut `req.body` sans cette ligne ?* `undefined` : le contrôleur ne recevrait aucune donnée du formulaire.

```javascript
app.use(express.static(path.join(__dirname, '..', 'public')));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `express.static` | Sert les fichiers d'un dossier tels quels. | Le CSS est envoyé au navigateur sans passer par une route. |
| `path.join(__dirname, '..', 'public')` | Assemble un chemin : `src` puis `..` (on remonte) puis `public`. | On obtient le dossier `public` à la racine du projet. |
| L'URL | `public` n'apparaît pas dans l'adresse. | `public/css/style.css` est servi à `/css/style.css`. |

> **À l'oral :** « On rend public le dossier public : ses fichiers, comme le CSS, sont envoyés tels quels au navigateur. C'est la seule exception : tout le reste passe par nos routes. »

- *Peut-on mettre un fichier sensible dans `public` ?* Non : tout ce qu'il contient est accessible à n'importe qui.

```javascript
app.engine('hbs', engine({ extname: '.hbs', defaultLayout: 'main', layoutsDir: …, partialsDir: …, helpers }));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `app.engine('hbs', …)` | Enregistre un moteur de templates pour les fichiers `.hbs`. | Express saura transformer nos vues en HTML. |
| `engine({...})` | La fonction d'express-handlebars, avec ses options. | Elle est importée avec `import { engine } from 'express-handlebars';`. |
| `extname: '.hbs'` | L'extension de nos vues. | Par défaut, ce serait `.handlebars`. |
| `defaultLayout: 'main'` | Le layout qui entoure chaque page. | `views/layouts/main.hbs`, avec la navigation et `{{{body}}}`. |
| `layoutsDir` / `partialsDir` | Où trouver les layouts et les partials. | Les partials s'appellent avec `{{> nav}}`, `{{> carte-page}}`… |
| `helpers` | L'objet `{ eq, includes, formatDate }`. | Ces fonctions deviennent utilisables dans les vues. Écrire `helpers` seul = `helpers: helpers`. |

> **À l'oral :** « On configure Handlebars : nos vues finissent par .hbs, chacune est placée dans le layout main, on indique où sont les layouts et les partials, et on donne nos helpers pour pouvoir les utiliser dans les vues. »

- *Que veut dire `helpers` seul, sans `: valeur` ?* C'est le raccourci vu en cours (object shorthand) : `helpers` équivaut à `helpers: helpers`.

```javascript
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, '..', 'views'));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `'view engine'` | Le moteur utilisé par défaut. | On écrit `res.render('home')` sans l'extension `.hbs`. |
| `'views'` | Le dossier où sont rangées les vues. | `res.render('sports/detail')` ouvre `views/sports/detail.hbs`. |

> **À l'oral :** « Ces deux réglages disent à Express d'utiliser Handlebars par défaut, et de chercher les vues dans le dossier views. Grâce à eux, res.render('sports/detail') trouve le bon fichier. »

```javascript
app.use('/athletes', athletesRoutes);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `'/athletes'` | Le préfixe d'URL. | Toutes les adresses qui commencent par `/athletes` vont à ce routeur. |
| `athletesRoutes` | Le routeur importé. | Express retire le préfixe : dans le routeur, `'/'` = `/athletes`. |

> **À l'oral :** « On branche le routeur des athlètes sur le préfixe /athletes. Toutes les URL qui commencent par /athletes lui sont confiées, et dans ce routeur les chemins sont écrits sans le préfixe. »

- *Dans le routeur, à quelle URL correspond `'/:id/modifier'` ?* À `/athletes/:id/modifier`, puisque le routeur est monté sur `/athletes`.

```javascript
app.use((req, res) => {
  res.status(404).render('erreurs/404', { titre: 'Introuvable', url: req.originalUrl });
});
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `app.use((req, res) => …)` | Middleware sans chemin : il s'applique à toutes les requêtes qui arrivent jusqu'à lui. | Placé après les routes, il ne reçoit que les URL qu'aucune route n'a traitées. |
| `res.status(404)` | Fixe le code de réponse HTTP : introuvable. | Le navigateur et les outils savent que la page n'existe pas. |
| `.render('erreurs/404', {...})` | Affiche la vue avec des données. | `req.originalUrl` = l'adresse demandée, affichée dans la page. |

> **À l'oral :** « C'est le middleware 404. Comme il est placé après toutes les routes, une requête n'arrive jusqu'ici que si aucune route n'a répondu : l'URL n'existe pas. On renvoie alors le code 404 et la page d'erreur, avec l'adresse demandée. »

- *Que se passe-t-il si on le place avant les routes ?* Toutes les pages renverraient 404 : il répondrait avant que les routes aient pu le faire.

```javascript
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('erreurs/500', { titre: 'Erreur serveur' });
});
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| 4 paramètres | Express reconnaît un gestionnaire d'erreurs à ses 4 paramètres. | Il ne reçoit que les requêtes où une erreur s'est produite. |
| `err` | L'erreur elle-même. | Ex. : une requête SQL qui échoue. |
| `console.error(err)` | Affiche le détail dans le terminal du serveur. | Pour le développeur, jamais pour l'utilisateur. |
| `next` | Pas utilisé, mais obligatoire. | Sans lui, il n'y aurait que 3 paramètres et Express ne le reconnaîtrait pas. |

> **À l'oral :** « C'est le middleware d'erreur, reconnu par Express parce qu'il a quatre paramètres. Toute erreur dans une route arrive ici : on affiche le détail dans la console pour le développeur, et on renvoie une page 500 neutre à l'utilisateur. Avec Express 5, les erreurs des fonctions async y arrivent toutes seules. »

- *Pourquoi ne pas montrer l'erreur à l'utilisateur ?* Elle révélerait le fonctionnement interne (fichiers, requêtes) : on la garde dans la console.

```javascript
app.listen(PORT, () => console.log('✅ Serveur Sport"heub" sur http://localhost:' + PORT));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `app.listen(PORT, …)` | Démarre le serveur : il attend les requêtes sur le port 3000. | Sans cette ligne, rien ne répond. |
| `() => …` | Fonction fléchée (callback) appelée une fois le serveur prêt. | Elle affiche l'adresse dans le terminal. |
| `+ PORT` | Concatène le texte et le numéro du port. | Résultat : `http://localhost:3000`. |

> **À l'oral :** « On démarre le serveur sur le port 3000. La fonction fléchée est appelée une fois le serveur prêt, et affiche dans le terminal l'adresse où ouvrir l'application. »

## 4. Les helpers

Les petites fonctions de src/helpers.js, utilisables dans les vues.

```javascript
return String(a) === String(b);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `String(...)` | Convertit une valeur en texte. | `3` devient `"3"`. |
| `===` | Égalité stricte : même valeur et même type. | Le cours conseille `===` plutôt que `==`. |
| `return` | Renvoie le résultat (vrai ou faux). | La vue s'en sert dans un `{{#if}}`. |

> **À l'oral :** « On compare les deux valeurs après les avoir converties en texte. Un formulaire renvoie toujours du texte, "3", alors que l'id d'un sport en base est un nombre, 3 : sans String, 3 === "3" serait faux et le bon sport ne serait plus présélectionné. »

- *Que vaut `3 === "3"` ?* `false` : la valeur est la même, mais pas le type (nombre contre texte).

```javascript
return Array.isArray(liste) && liste.map(String).includes(String(valeur));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `Array.isArray(liste)` | Vérifie que `liste` est bien un tableau. | Si elle vaut `undefined`, appeler `.map` planterait. |
| `&&` | « Et » : si la partie gauche est fausse, JavaScript s'arrête et renvoie `false`. | La partie droite ne s'exécute que si c'est un tableau. |
| `liste.map(String)` | Crée un nouveau tableau où chaque élément est converti en texte. | Même raison que pour `eq` : nombres contre textes. |
| `.includes(...)` | Vrai si le tableau contient la valeur. | Ex. : cocher un tag déjà associé à une page. |

> **À l'oral :** « On vérifie d'abord que c'est bien un tableau, pour ne pas planter sur une valeur vide. Ensuite, on convertit tout en texte et on regarde si la valeur est dans la liste. On s'en sert pour cocher les tags déjà associés à une page. »

- *Pourquoi tester `Array.isArray` d'abord ?* Si la liste est `undefined`, `.map` provoquerait une erreur. Grâce à `&&`, on s'arrête avant.

```javascript
if (!date) return '';
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `!date` | `!` inverse : vrai si `date` est vide, `null` ou `undefined`. | Un athlète peut ne pas avoir de date. |
| `return ''` | Renvoie une chaîne vide et arrête la fonction. | On n'affiche rien plutôt que « Invalid Date ». |

> **À l'oral :** « Si la date est vide, on renvoie une chaîne vide et on s'arrête : la page n'affiche rien au lieu d'un message d'erreur. »

```javascript
return new Date(date).toLocaleDateString('fr-FR');
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `new Date(date)` | Crée un objet date à partir de la valeur. | Fonctionne avec une date de la base ou un texte `AAAA-MM-JJ`. |
| `.toLocaleDateString('fr-FR')` | Formate la date à la française. | `2026-12-01` devient `01/12/2026`. |

> **À l'oral :** « On crée un objet Date, puis on le formate à la française, jour, mois, année. »

## 5. Les contrôleurs et Drizzle

Les lignes qu'on retrouve dans tous les contrôleurs.

```javascript
export async function liste(req, res) {
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `async` | La fonction peut utiliser `await`. | Elle attend les résultats de la base. |
| `req` | La requête : `req.params`, `req.body`, `req.originalUrl`… | Ce que le navigateur a envoyé. |
| `res` | La réponse : `res.render`, `res.redirect`, `res.status`… | Ce qu'on renvoie au navigateur. |

> **À l'oral :** « C'est une fonction de contrôleur, exportée pour que les routes l'appellent. Elle est async pour pouvoir attendre la base avec await. Express lui donne req, la requête reçue, et res, la réponse à envoyer. »

- *Qui appelle cette fonction ?* Express, quand une requête correspond à la route qui la référence (`router.get('/', controller.liste)`).

```javascript
const tousLesSports = await db.select().from(sports).orderBy(alpha(sports.nom));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `db.select().from(sports)` | `SELECT * FROM sports`. | `db` vient de `src/db/index.js`, `sports` du schéma. |
| `.orderBy(alpha(sports.nom))` | `ORDER BY alpha(nom)` : tri alphabétique. | `alpha()` (déclarée dans `db/index.js`) compare sans majuscules ni accents. N3. |
| `await` | Attend le résultat avant de continuer. | On obtient un tableau de sports. |

> **À l'oral :** « On récupère tous les sports, triés par nom. En SQL, ce serait SELECT * FROM sports ORDER BY alpha(nom). Le await attend le résultat, un tableau d'objets. »

- *Que renvoie `db.select()` ?* Toujours un tableau, même vide, même pour une seule ligne.

```javascript
sqlite.function('alpha', { deterministic: true }, (texte) =>
  String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
export const alpha = (colonne) => sql`alpha(${colonne})`;
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Le problème | Par défaut, SQLite trie par code de caractère. | Toutes les majuscules passent avant les minuscules (« Tour » avant « basketball »), et « é » après « z ». |
| `sqlite.function('alpha', …)` | Déclare une fonction SQL maison, écrite en JavaScript. | Elle met le texte en minuscules et retire les accents. |
| `normalize('NFD')` + `replace(…)` | Sépare chaque lettre de son accent, puis supprime les accents. | « Légendes » devient « legendes ». |
| `export const alpha = …` | Raccourci pour l'utiliser avec Drizzle. | Les contrôleurs écrivent `.orderBy(alpha(pages.titre))`. |

> **À l'oral :** « SQLite trie par code de caractère : les majuscules passent avant les minuscules et les lettres accentuées après le z, ce qui ne donne pas un ordre alphabétique. On déclare donc dans db/index.js une fonction SQL alpha qui compare le texte en minuscules et sans accents, et toutes les listes sont triées avec orderBy(alpha(...)). C'est ce qui garantit l'exigence N3. »

- *Pourquoi ne pas utiliser `asc()` ?* Avec `asc()`, « Histoire du Tour de France » passait avant « Histoire du basketball », car « T » majuscule a un code plus petit que « b ».

```javascript
const id = Number(req.params.id);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `req.params.id` | La valeur du `:id` de l'URL, toujours du texte. | `/sports/4` donne `"4"`. |
| `Number(...)` | Convertit en nombre. | `"4"` donne `4` ; `"abc"` donne `NaN` (« pas un nombre »). |

> **À l'oral :** « L'id arrive de l'URL sous forme de texte : on le convertit en nombre pour la base. Si l'URL contient autre chose qu'un nombre, on obtient NaN, ce qu'on teste juste après. »

- *Que donne `Number("abc")` ?* `NaN` (Not a Number), que `Number.isInteger` refuse.

```javascript
if (!Number.isInteger(id)) {
  return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `Number.isInteger(id)` | Vrai si `id` est un nombre entier. | Refuse `NaN` (`/sports/abc`) et `1.5`. |
| `res.status(400)` | Code 400 : requête invalide. | L'erreur vient de l'adresse demandée. |
| `return` | Arrête la fonction. | Sinon le code continuerait et Express répondrait deux fois (« headers already sent »). |

> **À l'oral :** « Si l'id n'est pas un nombre entier, la requête est invalide : on répond 400. Le return arrête la fonction ; sans lui, le code continuerait jusqu'au render final et Express essaierait de répondre deux fois. »

- *Pourquoi 400 et pas 404 ?* `abc` n'est même pas un id possible : c'est la requête qui est mal formée (400). Un nombre qui n'existe pas donne 404.

```javascript
const [sport] = await db.select().from(sports).where(eq(sports.id, id));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `.where(eq(sports.id, id))` | `WHERE id = ?` : filtre sur l'id. | Ici, `eq` est celui de Drizzle (importé de `drizzle-orm`). |
| `const [sport] =` | Déstructuration : prend le premier élément du tableau. | `select` renvoie un tableau ; s'il est vide, `sport` vaut `undefined`. |

> **À l'oral :** « On cherche le sport qui a cet id. Comme select renvoie toujours un tableau, les crochets récupèrent directement son premier élément. S'il n'y en a pas, sport vaut undefined, ce qu'on teste juste après pour répondre 404. »

- *Que vaut `sport` si l'id n'existe pas ?* `undefined`, car le tableau est vide.

```javascript
res.render('sports/detail', { titre: sport.nom, sport, pages: pagesDuSport });
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `'sports/detail'` | La vue : `views/sports/detail.hbs`. | Express l'insère dans le layout `main.hbs`. |
| `{ ... }` | Les données envoyées à la vue. | Dans la vue, on écrit `{{sport.nom}}`, `{{#each pages}}`… |
| `sport` | Raccourci de `sport: sport`. | Object shorthand, vu en cours. |

> **À l'oral :** « On affiche la vue sports/detail en lui envoyant le titre, le sport et la liste de ses pages. Handlebars remplit la vue avec ces données et renvoie le HTML. »

```javascript
.innerJoin(sports, eq(athletes.sportId, sports.id))
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `innerJoin` | Jointure SQL : relie deux tables. | Chaque athlète est relié à la ligne de son sport. |
| `eq(athletes.sportId, sports.id)` | La condition de jointure. | C'est la relation 1-N Sport → Athlètes. |

> **À l'oral :** « On relie chaque athlète à son sport grâce à la clé étrangère sport_id. On récupère ainsi le nom du sport en une seule requête, au lieu d'une requête par athlète. »

```javascript
.all()   /   .get()   /   .run()
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `.all()` | Exécute la requête et renvoie toutes les lignes (tableau). | Style synchrone de Ryan et du seed. |
| `.get()` | Renvoie une seule ligne, ou `undefined`. | Équivaut à `const [x] = await …`. |
| `.run()` | Exécute sans rien renvoyer d'utile (insert, update, delete). | Pour un delete, `.run().changes` = nombre de lignes supprimées. |

> **À l'oral :** « Avec better-sqlite3, on peut terminer une requête par all, get ou run au lieu d'utiliser await. all renvoie toutes les lignes, get une seule, run exécute sans résultat. Dans la transaction du seed, c'est obligatoire, car elle est synchrone. »

- *Quelle différence avec `await` ?* Le résultat est le même ; `await` est le style du cours, `.all()`/`.get()` le style synchrone.

```javascript
db.insert(athletes).values({ ...donnees, officiel: false }).returning().get();
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `db.insert(athletes).values({...})` | `INSERT INTO athletes (...) VALUES (...)`. | Ajoute une ligne. |
| `...donnees` | Décomposition (spread) : recopie tous les champs de `donnees`. | Puis on ajoute `officiel: false`. |
| `.returning().get()` | Renvoie la ligne insérée. | On récupère l'id choisi par SQLite pour rediriger vers la fiche. |

> **À l'oral :** « On insère l'athlète avec tous les champs du formulaire, en ajoutant officiel à false, puisqu'il est créé par un utilisateur. returning renvoie la ligne créée, ce qui donne son id. »

- *Comment connaît-on l'id du nouvel athlète ?* Grâce à `.returning()`, qui renvoie la ligne insérée avec l'id attribué par SQLite.

```javascript
db.update(athletes).set({ aLaUne: !athlete.aLaUne }).where(eq(athletes.id, id)).run();
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `db.update(...).set({...})` | `UPDATE athletes SET a_la_une = ...`. | Modifie des colonnes. |
| `!athlete.aLaUne` | Inverse le booléen. | Un seul bouton met ou retire de la une. |
| `.where(...)` | Indispensable. | Sans lui, tous les athlètes de la table seraient modifiés. |

> **À l'oral :** « On inverse la mise à la une de cet athlète : s'il y était, il n'y est plus, et inversement. Le where est indispensable, sinon on modifierait tous les athlètes. »

- *Que se passe-t-il sans `.where` ?* L'`update` s'applique à toutes les lignes de la table.

```javascript
res.redirect(`/athletes/${nouvel.id}`);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `res.redirect(...)` | Demande au navigateur d'aller sur une autre adresse (GET). | Principe Post / Redirect / Get. |
| Backticks et `${...}` | Template literal : insère une valeur dans le texte. | Donne `/athletes/7`. |

> **À l'oral :** « Après un POST réussi, on redirige vers la fiche. Si l'utilisateur rafraîchit la page, le navigateur refait un simple GET au lieu de renvoyer le formulaire, ce qui créerait un doublon. »

- *Pourquoi pas un `res.render` après le POST ?* Un rafraîchissement renverrait le formulaire et créerait un doublon. Avec la redirection, rafraîchir ne fait qu'un GET.

```javascript
const pagesUne = await db.select().from(pages).where(eq(pages.aLaUne, true)).orderBy(alpha(pages.titre));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `.where(eq(pages.aLaUne, true))` | `WHERE a_la_une = 1` : seulement les pages mises en avant. | C'est ce qui remplit le bloc « Pages à la une » (F13). |
| `.orderBy(alpha(pages.titre))` | Tri par titre. | N3 : toutes les listes sont triées. |

> **À l'oral :** « Dans le contrôleur de l'accueil, on récupère seulement les pages dont aLaUne vaut vrai, triées par titre. C'est ce qui affiche les éléments mis en avant sur la page d'accueil. »

- *Comment une page arrive-t-elle sur l'accueil ?* Quand on clique sur « Mettre à la une », `aLaUne` passe à `true` ; la requête de l'accueil la trouve alors.

```javascript
db.select({ id: pages.id, titre: pages.titre, … })
  .from(pages)
  .innerJoin(pageTags, eq(pageTags.pageId, pages.id))
  .where(eq(pageTags.tagId, id))
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `select({ ... })` | On choisit les colonnes à garder. | Sinon on recevrait aussi celles de `page_tags`, rangées à part. |
| `innerJoin(pageTags, …)` | Relie chaque page à ses lignes dans la table de liaison. | C'est la relation N-N Page ↔ Tag. |
| `.where(eq(pageTags.tagId, id))` | Garde les liens qui concernent ce tag. | On obtient les pages du tag. |

> **À l'oral :** « Pour afficher les pages d'un tag, on passe par la table de liaison page_tags : on relie les pages à leurs liens, et on ne garde que les liens du tag demandé. C'est la relation plusieurs-à-plusieurs vue du côté du tag. »

- *Pourquoi passer par `page_tags` ?* Une page a plusieurs tags et un tag plusieurs pages : les associations sont rangées dans cette table, une ligne par couple.

```javascript
nom: (body.nom ?? '').trim(),
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `body.nom` | Le champ `nom` envoyé par le formulaire. | `body` est `req.body`, passé à `lireFormulaire`. |
| `?? ''` | Si la valeur est `undefined` ou `null`, on prend `''` à la place. | Sinon `.trim()` planterait sur `undefined`. |
| `.trim()` | Enlève les espaces au début et à la fin. | Un nom fait seulement d'espaces devient vide et la validation le refuse. |

> **À l'oral :** « On lit le nom envoyé par le formulaire. Si le champ manque, on prend une chaîne vide, puis on enlève les espaces autour. Un nom tapé avec seulement des espaces devient vide, et la validation le refuse. »

- *Que fait `??` ?* C'est l'opérateur « valeur par défaut » : il garde la partie gauche, sauf si elle vaut `null` ou `undefined`.

```javascript
aLaUne: body.aLaUne === 'on',
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Case à cocher | Cochée, elle envoie `"on"` ; non cochée, elle n'est pas envoyée du tout. | `body.aLaUne` vaut donc `"on"` ou `undefined`. |
| `=== 'on'` | Comparaison qui donne `true` ou `false`. | La colonne `a_la_une` attend un booléen. |

> **À l'oral :** « Une case cochée envoie le texte on, et une case non cochée n'envoie rien. En comparant avec on, on obtient directement le booléen attendu par la base. »

```javascript
sportId: Number(body.sportId),
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `Number(...)` | Convertit le texte du formulaire en nombre. | Le `<select>` envoie `"3"`, la colonne `sport_id` attend `3`. |

> **À l'oral :** « Un formulaire envoie toujours du texte. On convertit l'id du sport en nombre, car la clé étrangère sport_id est un entier. »

```javascript
for (const champ of Object.keys(LIBELLES)) {
  if (!donnees[champ] || String(donnees[champ]).trim() === '') {
    erreurs.push(`Le champ « ${LIBELLES[champ]} » est obligatoire.`);
  }
}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `Object.keys(LIBELLES)` | Le tableau des clés de l'objet : `['nom', 'prenom', …]`. | La liste des champs obligatoires. |
| `for (const champ of …)` | Boucle sur chaque élément du tableau. | Un seul bloc de code vérifie les 7 champs. |
| `donnees[champ]` | Accès à une propriété par une variable. | Équivaut à `donnees.nom`, puis `donnees.prenom`… |
| `erreurs.push(...)` | Ajoute un message à la fin du tableau des erreurs. | Le formulaire les affichera. |

> **À l'oral :** « On parcourt chaque champ obligatoire. S'il est vide, on ajoute un message d'erreur au tableau. LIBELLES sert à afficher Date de naissance plutôt que le nom technique dateNaissance. »

- *Pourquoi `donnees[champ]` et pas `donnees.champ` ?* `donnees.champ` chercherait une propriété qui s'appelle vraiment « champ ». Les crochets utilisent la valeur de la variable.

```javascript
if (donnees.dateNaissance && !/^\d{4}-\d{2}-\d{2}$/.test(donnees.dateNaissance)) {
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `/^\d{4}-\d{2}-\d{2}$/` | Expression régulière : 4 chiffres, tiret, 2 chiffres, tiret, 2 chiffres. | `^` et `$` = début et fin : rien avant ni après. |
| `.test(...)` | Vrai si le texte respecte le modèle. | Le `!` inverse : on entre dans le `if` si le format est faux. |

> **À l'oral :** « On vérifie que la date respecte le format AAAA-MM-JJ, celui envoyé par un champ de type date. Si la date est remplie mais au mauvais format, on ajoute une erreur. »

```javascript
return res.status(400).render('athletes/formulaire', { titre: 'Nouvel athlète', athlete: donnees, sports: listeSports(), erreurs });
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `status(400)` | Code 400 : les données envoyées sont invalides. | Le sujet demande un code 400 pour un formulaire invalide. |
| `athlete: donnees` | On renvoie ce que l'utilisateur a tapé. | Le formulaire est prérempli : il ne perd pas sa saisie. |
| `erreurs` | Le tableau des messages. | Affiché par `{{#each erreurs}}` dans la vue. |

> **À l'oral :** « Si le formulaire est invalide, on répond 400 et on réaffiche le même formulaire, avec les messages d'erreur et les valeurs déjà saisies, pour que l'utilisateur n'ait qu'à corriger. »

- *Pourquoi ne pas rediriger ici ?* Une redirection ferait perdre la saisie et les messages ; on réaffiche donc directement le formulaire.

```javascript
const resultat = db.delete(athletes).where(eq(athletes.id, id)).run();
if (resultat.changes === 0) return res.status(404)…
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `db.delete(athletes).where(...)` | `DELETE FROM athletes WHERE id = ?`. | Supprime la ligne de cet athlète. |
| `resultat.changes` | Le nombre de lignes supprimées. | 0 = aucun athlète n'avait cet id : on répond 404. |

> **À l'oral :** « On supprime l'athlète. run renvoie un objet dont changes est le nombre de lignes supprimées : s'il vaut zéro, l'athlète n'existait pas, et on répond 404 sans faire de requête supplémentaire. »

- *Que deviennent les liens d'une page supprimée ?* Pour une page, les lignes de `page_tags` partent toutes seules grâce à `ON DELETE CASCADE`. Un athlète, lui, n'a pas de liens.

## 6. Les vues Handlebars

Les fichiers .hbs : du HTML avec des « trous » {{…}} que Handlebars remplit avec les données envoyées par res.render.

```javascript
{{!-- Un sport et ses pages (F11, relation 1-N Sport → Pages). --}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{!-- … --}}` | Commentaire Handlebars. | Jamais envoyé au navigateur, contrairement à un commentaire HTML `<!-- -->`. |

> **À l'oral :** « C'est un commentaire Handlebars : il sert à expliquer la vue aux développeurs, mais il n'apparaît pas dans le HTML envoyé au navigateur. »

- *Différence avec `<!-- … -->` ?* Un commentaire HTML est envoyé au navigateur (visible avec « Afficher le code source ») ; `{{!-- --}}` est retiré par Handlebars.

```javascript
<h1>{{sport.nom}}</h1>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{ … }}` | Affiche une valeur envoyée par `res.render`. | Le contrôleur a envoyé `{ sport }` : on lit sa propriété `nom`. |
| `sport.nom` | Le point accède à une propriété de l'objet. | Comme en JavaScript. |
| Échappement | Les doubles accolades échappent le HTML. | Si quelqu'un écrit `<script>` dans un nom, il s'affiche comme du texte et ne s'exécute pas. |

> **À l'oral :** « Les doubles accolades affichent une donnée envoyée par le contrôleur, ici le nom du sport. Handlebars échappe automatiquement le texte : un script tapé par un utilisateur s'affiche comme du texte, sans s'exécuter. »

- *Que se passe-t-il si un utilisateur écrit `<script>` dans une biographie ?* Il s'affiche tel quel : `{{ }}` transforme `<` en `&lt;`. C'est une protection contre les failles XSS.

```javascript
{{{body}}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Triples accolades | Insèrent du HTML sans l'échapper. | `body` est déjà du HTML : la vue rendue (ex. `sports/detail.hbs`). |
| Dans `layouts/main.hbs` | L'endroit où la vue est placée dans le layout. | Le layout fournit `<head>`, la nav et le pied de page autour. |

> **À l'oral :** « Dans le layout, les triples accolades insèrent le HTML de la vue demandée, sans l'échapper, puisque c'est du HTML qu'on a produit nous-mêmes. Chaque page est ainsi entourée du même en-tête, de la navigation et du pied de page. »

- *Pourquoi trois accolades et pas deux ?* Avec deux, le HTML de la vue serait échappé et s'afficherait comme du texte brut (`<h1>…`) au lieu d'être interprété.

```javascript
<title>{{#if titre}}{{titre}} — {{/if}}Sport"heub"</title>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{#if titre}} … {{/if}}` | Condition : le bloc ne s'affiche que si `titre` existe. | Chaque contrôleur envoie un `titre` dans `res.render`. |
| Résultat | Avec un titre : « Tennis — Sport"heub" ». Sans : « Sport"heub" ». | Le nom de la page apparaît dans l'onglet du navigateur. |

> **À l'oral :** « Dans le layout, le titre de l'onglet affiche le titre envoyé par le contrôleur s'il existe, suivi du nom du site. Sinon, seulement le nom du site. »

```javascript
{{> nav}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{> nom}}` | Insère un partial : un morceau de vue réutilisable. | Le fichier `views/partials/nav.hbs`. |
| Dans le layout | La navigation est donc sur toutes les pages. | Exigence N1. |

> **À l'oral :** « Cette ligne insère le partial nav, le fichier views/partials/nav.hbs. Comme elle est dans le layout, la navigation principale apparaît sur toutes les pages, ce qui répond à l'exigence N1. »

- *Où Handlebars cherche-t-il `nav` ?* Dans le dossier indiqué par `partialsDir` dans `server.js` : `views/partials/`.

```javascript
<link rel="stylesheet" href="/css/style.css">
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `href="/css/style.css"` | Le navigateur demande ce fichier au serveur. | `express.static` le sert depuis `public/css/style.css`. |

> **À l'oral :** « Le navigateur fait une deuxième requête pour récupérer la feuille de style. Le serveur la sert depuis le dossier public grâce à express.static, sans passer par une route. »

```javascript
{{#if pages.length}} … {{else}} <p>Aucune page sur ce sport pour le moment.</p> {{/if}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `pages.length` | Le nombre d'éléments du tableau. | 0 est considéré comme faux par `#if`. |
| `{{else}}` | Ce qui s'affiche si la condition est fausse. | Un message clair plutôt qu'une page vide. |

> **À l'oral :** « On teste si le tableau contient au moins un élément. Si oui, on affiche la liste ; sinon, un message indique qu'il n'y a rien. Zéro est considéré comme faux. »

- *Que fait `{{pages.length}}` seul, dans un titre ?* Il affiche le nombre, comme dans « Pages sur ce sport (3) ».

```javascript
{{#each sports}}
  <a href="/sports/{{id}}">{{nom}}</a>
{{/each}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{#each sports}}` | Répète le bloc pour chaque élément du tableau. | Une carte par sport. |
| `{{id}}`, `{{nom}}` | Dans la boucle, on lit directement les propriétés de l'élément courant. | Pas besoin d'écrire `sport.id`. |
| `href="/sports/{{id}}"` | Construit l'URL de la fiche. | N2 : chaque élément affiché mène à sa page de détail. |

> **À l'oral :** « La boucle each répète le bloc pour chaque sport du tableau. À l'intérieur, on lit directement les propriétés de l'élément courant, id et nom, et on construit le lien vers sa page de détail. »

- *Que vaut `{{this.id}}` dans une boucle ?* La même chose que `{{id}}` : `this` est l'élément courant ; l'écrire est facultatif.

```javascript
{{#each erreurs}}<li>{{this}}</li>{{/each}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{this}}` | L'élément courant lui-même. | Ici, chaque erreur est un texte, pas un objet. |

> **À l'oral :** « Quand le tableau contient de simples textes, comme les messages d'erreur, on affiche l'élément courant avec this. »

```javascript
{{> carte-page page=this}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `carte-page` | Le partial `views/partials/carte-page.hbs`. | La même carte sert sur l'accueil, la page d'un sport et la page d'un tag. |
| `page=this` | Paramètre du partial : dans le partial, `page` vaut l'élément courant. | Le partial écrit `{{page.titre}}`, `{{page.id}}`… |

> **À l'oral :** « Dans la boucle, on insère le partial carte-page en lui passant l'élément courant sous le nom page. La même carte est ainsi réutilisée partout où l'on affiche des pages. »

- *Pourquoi un partial plutôt que de copier le HTML ?* On l'écrit une fois ; une correction s'applique partout.

```javascript
{{#if (eq fiabilite "verifie")}} … {{else if (eq fiabilite "non_verifie")}} … {{/if}}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `(eq fiabilite "verifie")` | Sous-expression : appelle le helper `eq`, et son résultat sert de condition. | `#if` seul ne sait tester que vrai ou faux, pas une égalité. |
| `{{else if …}}` | Teste une autre condition si la première est fausse. | Un badge différent pour chaque valeur. |

> **À l'oral :** « Dans le partial du badge, on compare la fiabilité à chaque valeur possible grâce au helper eq, entre parenthèses. Selon le résultat, on affiche le badge Vérifié, Non vérifié ou Fake. »

- *Pourquoi des parenthèses autour de `eq` ?* Elles appellent le helper et donnent son résultat à `#if`.

```javascript
<option value="{{id}}" {{#if (eq id ../athlete.sportId)}}selected{{/if}}>{{nom}}</option>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `value="{{id}}"` | La valeur envoyée au serveur : l'id du sport. | Arrive dans `req.body.sportId`. |
| `../athlete.sportId` | `../` remonte d'un niveau, hors de la boucle. | Dans `{{#each sports}}`, on est au niveau d'un sport ; `athlete` est au niveau de la page. |
| `selected` | Présélectionne l'option. | Le sport actuel de l'athlète est déjà choisi en modification. |

> **À l'oral :** « Pour chaque sport, on crée une option dont la valeur est son id. Si cet id est celui du sport de l'athlète, on ajoute selected. Le ../ permet de sortir de la boucle des sports pour lire l'athlète. »

- *Pourquoi `../` ?* Dans la boucle, `athlete` n'existe pas au niveau courant (un sport) : on remonte au niveau des données de la page.

```javascript
<form method="POST" action="{{#if athlete.id}}/athletes/{{athlete.id}}/modifier{{else}}/athletes{{/if}}">
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `method="POST"` | Le formulaire envoie un POST. | Il modifie la base. |
| `action="…"` | L'adresse où envoyer le formulaire. | Calculée selon le mode. |
| `{{#if athlete.id}}` | Un athlète avec un id existe déjà : on est en modification. | Sinon, création : envoi vers `/athletes`. |

> **À l'oral :** « Le même formulaire sert à créer et à modifier. S'il reçoit un athlète qui a un id, il l'envoie vers /athletes/id/modifier ; sinon, vers /athletes pour une création. »

```javascript
<input name="nom" value="{{athlete.nom}}" required>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `name="nom"` | Devient la clé dans `req.body`. | Le contrôleur lit `req.body.nom`. |
| `value="{{athlete.nom}}"` | Préremplit le champ. | En modification, ou après une erreur de validation. |
| `required` | Le navigateur refuse l'envoi si le champ est vide. | Contournable : le serveur valide quand même. |

> **À l'oral :** « L'attribut name devient la clé dans req.body côté serveur, value préremplit le champ, et required demande au navigateur de ne pas envoyer un champ vide. Comme required se contourne, le serveur revalide tout. »

```javascript
<input type="checkbox" name="aLaUne" {{#if athlete.aLaUne}}checked{{/if}}>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `checked` | Coche la case à l'affichage. | Si l'athlète est déjà à la une. |
| À l'envoi | Cochée : envoie `"on"` ; non cochée : rien. | D'où `body.aLaUne === 'on'` dans le contrôleur. |

> **À l'oral :** « La case est cochée si l'athlète est déjà à la une. À l'envoi, seule une case cochée est transmise, avec la valeur on. »

```javascript
<form method="POST" action="/athletes/{{athlete.id}}/supprimer" data-confirmer="Supprimer cet athlète ?">
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Formulaire POST | Supprimer modifie la base : jamais par un lien (GET). | Le bouton envoie un POST vers la route `supprimer`. |
| `data-confirmer="…"` | Attribut personnalisé (`data-…`) qui contient le message à afficher. | Le script `public/js/confirmation.js` repère ces formulaires et ouvre la boîte de confirmation du site avant l'envoi. |

> **À l'oral :** « Supprimer passe par un petit formulaire en POST. L'attribut data-confirmer contient la question à poser : avant l'envoi, notre script ouvre une boîte de confirmation dans le style du site. Si l'utilisateur annule, rien n'est envoyé. »

- *Pourquoi ne pas utiliser `confirm()` ?* `confirm()` ouvre la fenêtre native du navigateur, impossible à mettre en forme en CSS : elle détonnait avec le reste du site.

```javascript
<dialog id="confirmation" class="boite-confirmation"> … </dialog>
<script src="/js/confirmation.js" defer></script>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `<dialog>` | Élément HTML de boîte de dialogue, caché par défaut. | Partial `confirmation.hbs`, inclus une fois dans le layout : disponible sur toutes les pages. |
| `showModal()` / `close()` | Ouvre la boîte par-dessus la page (le reste est grisé) / la referme. | La touche Échap la ferme aussi. |
| `<script … defer>` | Script externe exécuté une fois la page construite (cours « JavaScript et le HTML »). | Le script peut trouver les formulaires et la boîte dans le DOM. |

> **À l'oral :** « La boîte de confirmation est un élément dialog placé dans le layout, donc présent sur toutes les pages. Le script confirmation.js, chargé avec defer, écoute l'envoi des formulaires qui ont data-confirmer : il bloque l'envoi avec preventDefault, affiche le message avec textContent et ouvre la boîte. Supprimer envoie le formulaire, Annuler referme la boîte. »

- *Que fait `event.preventDefault()` ?* Il bloque l'envoi normal du formulaire, le temps que l'utilisateur confirme (comme dans le cours, sur le formulaire de contact).
- *Pourquoi `textContent` et pas `innerHTML` ?* `textContent` insère du texte simple, sans interpréter de HTML : aucun risque d'injection (le cours le recommande).

```javascript
<p>L'adresse <code>{{url}}</code> n'existe pas.</p>
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `{{url}}` | L'adresse demandée, envoyée par le middleware 404 ou le contrôleur. | `url: req.originalUrl` dans `res.render`. |

> **À l'oral :** « La page 404 affiche l'adresse demandée, que le serveur lui transmet avec req.originalUrl. Elle est échappée comme toute donnée affichée avec deux accolades. »

## 7. Retracer ma route : les Sports

Le trajet complet de la requête GET /sports/4 (la page du Tennis et de ses pages), fichier par fichier, du clic jusqu'à l'affichage.

### Étape 1 — Navigateur : `views/sports/liste.hbs`

```javascript
<a href="/sports/{{id}}" class="carte-lien">
```

Sur la liste des sports, l'utilisateur clique sur la carte Tennis. Le lien a été construit par la boucle `{{#each sports}}` : le navigateur envoie la requête `GET /sports/4`.

### Étape 2 — Serveur : `src/server.js`

```javascript
app.use(express.urlencoded(…));
app.use(express.static(…));
```

Les middlewares s'exécutent dans l'ordre. `urlencoded` n'a rien à lire (c'est un GET, sans formulaire). `static` cherche un fichier `public/sports/4`, n'en trouve pas, et passe la main.

### Étape 3 — Serveur : `src/server.js`

```javascript
app.use('/', homeRoutes);
app.use('/tags', tagsRoutes);
app.use('/athletes', athletesRoutes);
app.use('/sports', sportsRoutes);
```

Express teste les routeurs dans l'ordre. Le routeur de l'accueil ne connaît que `/`, ceux des tags et des athlètes ne correspondent pas. `/sports` correspond : la requête est confiée à `sportsRoutes`, et le préfixe est retiré. Le routeur voit `/4`.

### Étape 4 — Routes : `src/routes/sports.js`

```javascript
router.get('/', sportsController.liste);
router.get('/:id', sportsController.detail);
```

`'/'` ne correspond pas à `/4`. `'/:id'` correspond : Express range `"4"` dans `req.params.id` et appelle `sportsController.detail(req, res)`.

### Étape 5 — Contrôleur : `src/controllers/sportsController.js`

```javascript
const id = Number(req.params.id);
if (!Number.isInteger(id)) { return res.status(400)… }
```

`"4"` devient `4`. C'est un entier : on continue. (Avec `/sports/abc`, on s'arrêterait ici avec un 400.)

### Étape 6 — Modèle : `src/db/index.js + schema.js`

```javascript
const [sport] = await db.select().from(sports).where(eq(sports.id, id));
```

Drizzle traduit en SQL `SELECT * FROM sports WHERE id = 4` et l'envoie à SQLite (`sportheub.db`, ouverte dans `db/index.js`). On récupère `{ id: 4, nom: 'Tennis', type: 'individuel', … }`. (Avec `/sports/9999`, `sport` vaudrait `undefined` : 404.)

### Étape 7 — Modèle : `src/controllers/sportsController.js`

```javascript
const pagesDuSport = await db.select().from(pages).where(eq(pages.sportId, id)).orderBy(alpha(pages.titre));
```

Deuxième requête, la relation 1-N : `SELECT * FROM pages WHERE sport_id = 4 ORDER BY alpha(titre)`. On obtient le tableau des pages du Tennis, triées par titre (N3).

### Étape 8 — Contrôleur : `src/controllers/sportsController.js`

```javascript
res.render('sports/detail', { titre: sport.nom, sport, pages: pagesDuSport });
```

Le contrôleur choisit la vue et lui envoie les données. Grâce à `app.set('views', …)` et `'view engine'`, Express ouvre `views/sports/detail.hbs`.

### Étape 9 — Vue : `views/sports/detail.hbs`

```javascript
<h1>{{sport.nom}}</h1>
{{#each pages}} {{> carte-page page=this}} {{/each}}
```

Handlebars remplit la vue : le nom du sport, le lien vers `/sports/4/athletes`, puis une carte par page grâce au partial `carte-page`, qui utilise lui-même le partial `badge-fiabilite` et le helper `eq`.

### Étape 10 — Vue : `views/layouts/main.hbs`

```javascript
<title>{{#if titre}}{{titre}} — {{/if}}Sport"heub"</title>
{{> nav}}
{{{body}}}
```

Le HTML de la vue est placé dans le layout, à la place de `{{{body}}}`. Le layout ajoute le titre de l'onglet (« Tennis — Sport"heub" »), la navigation et le pied de page.

### Étape 11 — Navigateur : `public/css/style.css`

```javascript
<link rel="stylesheet" href="/css/style.css">
```

Le serveur répond 200 avec la page HTML. Le navigateur lit le `<link>` et fait une deuxième requête, `GET /css/style.css`, servie directement par `express.static`. La page s'affiche.

**Les autres cas :**

- `/sports/abc` : Étape 5 : `Number("abc")` donne `NaN` → 400, page `erreurs/400`.
- `/sports/9999` : Étape 6 : aucun sport, `sport` vaut `undefined` → 404, page `erreurs/404` avec l'adresse.
- `/sportz` : Étape 3 : aucun routeur ne correspond → middleware 404 en fin de `server.js`.
- `Erreur SQL` : N'importe quelle étape du modèle : l'erreur part vers le middleware 500 (4 paramètres), détail dans la console.
- `/sports/4/athletes` : Même trajet, mais l'étape 4 choisit `'/:id/athletes'` → `athletesDuSport`, la 2e requête filtre `athletes` par `sport_id`, et la vue est `sports/athletes.hbs` avec le partial `carte-athlete`.

> **À l'oral :** « Quand on ouvre /sports/4, server.js confie la requête au routeur des sports, qui appelle la fonction detail avec l'id 4. Le contrôleur vérifie l'id, demande le sport puis ses pages à la base avec Drizzle, et appelle res.render. Handlebars remplit la vue sports/detail, la place dans le layout avec la navigation, et le serveur renvoie la page HTML. Si l'id n'est pas un nombre, on répond 400 ; s'il n'existe pas, 404. »

## 8. Les notions du cours

Les méthodes et principes vus en cours, et où on les retrouve dans Sport"heub (avec nos écarts par rapport au cours, expliqués).

```javascript
GET    /athletes            → lire
POST   /athletes            → créer
PUT    /athletes/:id        → mettre à jour (API)
DELETE /athletes/:id        → supprimer (API)
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| GET | Récupère une ressource, sans rien modifier. | Toutes nos pages : listes, fiches, formulaires vides. |
| POST | Envoie des données pour créer ou soumettre un formulaire. | Création, modification, suppression, mise à la une. |
| PUT / PATCH / DELETE | Mettre à jour (entièrement / en partie) et supprimer, dans une API REST. | Un formulaire HTML ne sait envoyer que GET et POST : on ne les utilise pas. |

> **À l'oral :** « Le cours présente les méthodes HTTP : GET pour lire, POST pour créer, PUT ou PATCH pour modifier et DELETE pour supprimer. Comme un formulaire HTML ne peut envoyer que GET ou POST, nos modifications et suppressions passent par des POST, sur des adresses comme /athletes/3/modifier ou /athletes/3/supprimer, exactement comme les routes POST /movies/:id/delete du cours. »

- *Pourquoi pas `DELETE /athletes/:id` ?* Un formulaire HTML n'envoie que GET ou POST. Le cours le dit : nos routes sont `POST /movies/:id` et `POST /movies/:id/delete`.
- *Pourquoi ne jamais modifier la base avec un GET ?* Un GET doit seulement lire : un navigateur ou un robot peut déclencher un lien en préchargeant les pages.

```javascript
200 OK · 302 Found (redirect) · 400 Bad Request · 404 Not Found · 500 Internal Server Error
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| 2xx — succès | 200 : la page est renvoyée. | Toutes nos pages affichées normalement. |
| 3xx — redirection | 302 : « va voir cette autre adresse ». | `res.redirect(...)` après un POST réussi. |
| 4xx — erreur client | 400 : requête invalide ; 404 : introuvable. | `/sports/abc` → 400 ; `/sports/9999` ou URL inconnue → 404 ; formulaire invalide → 400. |
| 5xx — erreur serveur | 500 : le serveur n'a pas pu traiter la demande. | Le middleware à 4 paramètres de `server.js`. |

> **À l'oral :** « Les codes de statut indiquent le résultat d'une requête : 2xx succès, 3xx redirection, 4xx erreur du client, 5xx erreur du serveur. Chez nous : 200 pour les pages, 302 pour les redirections après un POST, 400 pour un id non numérique ou un formulaire invalide, 404 pour un élément ou une URL introuvable, et 500 pour une erreur inattendue. »

- *Différence entre 400 et 404 ?* 400 : la requête elle-même est mal formée (`/sports/abc`). 404 : elle est correcte mais l'élément n'existe pas (`/sports/9999`).
- *Pourquoi le cours parle de 201 ?* 201 Created est renvoyé par une API qui crée une ressource. Nous redirigeons vers la fiche (302), ce qui est plus adapté à un site avec des pages.

```javascript
GET  /athletes               liste
GET  /athletes/nouveau       formulaire vide
POST /athletes               création
GET  /athletes/:id           détail
GET  /athletes/:id/modifier  formulaire prérempli
POST /athletes/:id/modifier  modification
POST /athletes/:id/supprimer suppression
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| CRUD | Create, Read, Update, Delete : les 4 opérations de base sur une ressource. | Les entités A (pages) et B (athlètes) ont chacune leur CRUD (F1 à F10). |
| Convention du cours | Une ressource = un préfixe d'URL, et une route par opération. | Nous la suivons, en français (`nouveau`, `modifier`, `supprimer`). |

> **À l'oral :** « Comme dans le cours, chaque ressource a son CRUD : lire la liste et le détail en GET, créer, modifier et supprimer en POST. Pour créer ou modifier, il y a deux routes : un GET qui affiche le formulaire, puis un POST qui enregistre. »

- *Pourquoi deux routes pour créer ?* Le GET affiche le formulaire vide ; le POST reçoit les données envoyées et les enregistre.

```javascript
req.params.id     // /sports/4          → "4"
req.query.q       // /recherche?q=tennis → "tennis"
req.body.nom      // champ name="nom" d'un formulaire POST
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `req.params` | Les paramètres de route (`:id`). | Toutes nos fiches : `/sports/:id`, `/athletes/:id`. |
| `req.query` | La query string, après le `?`. | Pas utilisée : nous n'avons pas de recherche. |
| `req.body` | Les champs d'un formulaire POST. | Rempli par `express.urlencoded` : création et modification. |

> **À l'oral :** « Le cours montre trois façons de recevoir des données : les paramètres de route dans req.params, la query string dans req.query, et le corps d'un formulaire dans req.body. Nous utilisons req.params pour les id dans l'URL et req.body pour les formulaires. »

```javascript
// Dangereux (injection SQL) :
const q = `SELECT * FROM athletes WHERE nom = '${req.body.nom}'`;
// Avec Drizzle :
db.select().from(athletes).where(eq(athletes.nom, req.body.nom));
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| ORM | Outil qui manipule la base avec du code (objets, fonctions) au lieu de chaînes SQL. | Nous utilisons Drizzle, comme dans le cours. |
| Sécurité | Drizzle envoie les valeurs séparément de la requête. | Une saisie malveillante ne peut pas être interprétée comme du SQL (injection). |
| Maintenance, équipe, productivité | Structure définie à un seul endroit (`schema.js`), migrations versionnées, CRUD sans tout réécrire. | À 4, chacun récupère les évolutions de la base avec `git pull`. |

> **À l'oral :** « Comme le montre le cours, un ORM évite d'écrire le SQL dans des chaînes. C'est plus sûr, car les valeurs sont envoyées séparément et ne peuvent pas injecter de SQL ; plus facile à maintenir, car les tables sont décrites une seule fois dans schema.js ; et pratique en équipe, grâce aux migrations commitées. Drizzle reste très proche du SQL, et un ORM ne dispense pas de le comprendre. »

- *Qu'est-ce qu'une injection SQL ?* Un utilisateur tape du SQL dans un champ (`' OR 1=1 --`) qui, collé dans une chaîne, change le sens de la requête.
- *Quelles limites a un ORM ?* Il peut être moins performant sur des requêtes complexes, et ajoute une couche d'abstraction.

```javascript
npm run db:generate   // drizzle-kit generate : compare schema.js et écrit le SQL dans drizzle/
npm run db:migrate    // applique les migrations sur sportheub.db
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Migration | Fichier SQL versionné qui fait évoluer la structure de la base. | `drizzle/0000_creation_tables.sql` crée nos 5 tables. |
| Commitées | Le dossier `drizzle/` est dans git, pas la base. | Le prof recrée la base depuis un clone vierge avec `npm run setup`. |

> **À l'oral :** « À chaque modification du schéma, on génère une migration avec drizzle-kit, puis on l'applique. Les migrations sont commitées : récupérer le projet, c'est aussi récupérer les évolutions de la base. La base elle-même n'est pas dans git, elle est recréée par npm run setup. »

```javascript
"scripts": {
  "setup": "npm run db:migrate && npm run seed",
  "start": "node src/server.js",
  "dev": "node --watch src/server.js"
}
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Scripts npm | Commandes nommées dans `package.json`, lancées avec `npm run nom`. | `npm start` est un raccourci (pas besoin de `run`). |
| `&&` | Enchaîne deux commandes : la 2e seulement si la 1re réussit. | Le seed ne tourne que si les migrations ont marché. |
| dependencies / devDependencies | Paquets nécessaires pour faire tourner l'app / seulement pour développer. | `drizzle-kit` est en `--save-dev`, comme dans le cours. |
| `node --watch` | Redémarre le serveur à chaque modification. | Remplace nodemon, utilisé dans le cours, sans paquet en plus. |

> **À l'oral :** « Les scripts npm automatisent nos commandes et sont les mêmes pour tout le groupe : setup crée la base puis la remplit, start lance le serveur, dev le relance à chaque modification. Les outils utiles seulement en développement, comme drizzle-kit, sont en devDependencies. »

- *À quoi sert `npx` ?* Il exécute la commande d'un paquet installé dans le projet (`node_modules/.bin`), sans l'installer globalement.

```javascript
// CommonJS (cours)                       // ESM (Sport"heub")
const express = require('express');      import express from 'express';
module.exports = router;                 export default router;
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| CommonJS | `require` et `module.exports`, le système par défaut de Node. | Utilisé dans le cours. |
| ESM | `import` et `export`, la syntaxe moderne de JavaScript. | Notre choix : `"type": "module"` dans `package.json`. |
| Conséquences | Extension `.js` obligatoire dans les imports ; pas de `__dirname`. | D'où les deux lignes `fileURLToPath` / `path.dirname` dans `server.js`. |

> **À l'oral :** « Le cours utilise CommonJS, avec require et module.exports. Nous avons choisi les modules ESM, avec import et export, en ajoutant type module dans package.json. Le principe est le même ; les différences sont l'extension .js obligatoire et l'absence de __dirname, qu'on recrée. »

- *Équivalent de `module.exports = { add, subtract }` ?* Des exports nommés : `export function add…` ; l'import se fait avec `import { add } from './math.js'`.

```javascript
// Promesse avec then / catch
db.select().from(sports).then(liste => …).catch(err => …);
// async / await (notre convention, comme le cours)
const liste = await db.select().from(sports);
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| Promesse | Objet qui représente un résultat qui arrivera plus tard. | Les requêtes à la base prennent du temps. |
| `async` / `await` | `await` attend le résultat ; seulement dans une fonction `async`. | Convention du cours, utilisée dans nos contrôleurs. |
| Erreurs | Avec `then`, on les gère dans `catch` ; avec `await`, Express 5 les envoie au middleware 500. | Pas de `try`/`catch` nécessaire dans nos routes. |

> **À l'oral :** « Une requête à la base est asynchrone : elle renvoie une promesse. Comme le cours, on utilise async et await, plus lisibles que then et catch. Avec Express 5, si une requête échoue dans une fonction async, l'erreur part toute seule vers le middleware 500. »

```javascript
const a = 1;  let b = 2;          // pas de var
3 === '3'   // false (== donnerait true)
const f = (x) => x * 2;           // fonction fléchée
const { nom, prenom } = athlete;  // déstructuration
{ sport }   // = { sport: sport } (object shorthand)
{ ...donnees, officiel: false }   // spread
`/athletes/${id}`                 // template literal
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `const` / `let` / `var` | `const` par défaut, `let` si la valeur change, jamais `var` (portée de fonction). | Partout dans le projet. |
| `===` | Égalité stricte (valeur et type). | Helper `eq`, `body.aLaUne === 'on'`. |
| Fonction fléchée | Écriture courte d'une fonction. | Middlewares de `server.js`, callback de `listen`. |
| Déstructuration | Récupère des valeurs d'un objet ou d'un tableau. | `const [sport] = await …`. |
| Shorthand et spread | `{ sport }` ; `...` recopie les propriétés. | `res.render(…, { sport })` ; `values({ ...donnees })`. |
| Template literal | Texte entre backticks avec `${…}`. | `res.redirect(`/athletes/${id}`)`. |

> **À l'oral :** « On applique les bases du cours : const par défaut, let si la valeur change, jamais var ; l'égalité stricte ; les fonctions fléchées ; la déstructuration, comme const [sport] ; le raccourci d'objet et le spread ; et les template literals pour construire les adresses. »

- *Pourquoi éviter `var` ?* Sa portée est la fonction entière, pas le bloc : une variable redéclarée dans un `if` écrase celle de l'extérieur.

```javascript
isDone: integer('is_done', { mode: 'boolean' })
createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`)
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| SQLite | N'a ni type booléen ni type date : il stocke des entiers. | Exactement comme dans l'exemple `tasks` du cours. |
| `mode` | Demande à Drizzle de convertir. | On manipule `true`/`false` (`aLaUne`, `officiel`) et des objets `Date` (`dateModification`). |

> **À l'oral :** « Comme le montre le cours, SQLite stocke les booléens et les dates sous forme d'entiers. L'option mode demande à Drizzle de faire la conversion, ce qui nous permet de manipuler true, false et des dates dans le code. »

```javascript
DATABASE_URL="file:./db/database.db"   // .env du cours
new Database('sportheub.db')          // Sport"heub"
```

| Morceau | Ce que c'est | Pourquoi ici |
|---|---|---|
| `.env` et dotenv | Variables d'environnement, jamais commitées. | Le cours stocke ainsi l'URL de la base. |
| Notre choix | Le chemin de la base est fixe : aucune variable d'environnement. | Le sujet n'exige un `.env.example` que si l'application en a besoin : rien à configurer pour le prof. |

> **À l'oral :** « Le cours range l'adresse de la base dans un fichier .env. Chez nous, le chemin de la base est fixe, à la racine du projet : l'application n'a besoin d'aucune variable d'environnement, donc pas de .env à créer, ce qui simplifie le lancement depuis un clone vierge. »
