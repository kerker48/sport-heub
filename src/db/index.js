// Connexion à la base SQLite. Tous les autres fichiers importent `db` depuis ici.
// Responsable : Kerouann.
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sql } from 'drizzle-orm';

// Ouvre (ou crée) le fichier sportheub.db.
// Le chemin est relatif au dossier d'où l'on lance la commande : toujours la racine du projet
// (c'est le cas avec npm start, npm run setup…).
const sqlite = new Database('sportheub.db');

// SQLite n'applique pas les clés étrangères par défaut : on les active.
// Sans cette ligne, ON DELETE CASCADE sur page_tags ne ferait rien.
sqlite.pragma('foreign_keys = ON');

// Tri alphabétique (N3) : par défaut, SQLite compare les codes des caractères,
// donc toutes les majuscules passent avant les minuscules (« Tour » avant « basketball »)
// et les lettres accentuées après « z ». On déclare une fonction SQL alpha() qui met
// le texte en minuscules et retire les accents : « Légendes » se trie comme « legendes ».
sqlite.function('alpha', { deterministic: true }, (texte) =>
  String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
);

export const db = drizzle(sqlite);

// À utiliser dans les requêtes : .orderBy(alpha(pages.titre)) au lieu de .orderBy(asc(pages.titre))
export const alpha = (colonne) => sql`alpha(${colonne})`;
