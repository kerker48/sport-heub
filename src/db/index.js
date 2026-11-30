// Connexion à la base SQLite. Tous les autres fichiers importent `db` depuis ici.
// Responsable : Kerouann.
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';

// Ouvre (ou crée) le fichier sportheub.db.
// Le chemin est relatif au dossier d'où l'on lance la commande : toujours la racine du projet
// (c'est le cas avec npm start, npm run setup…).
const sqlite = new Database('sportheub.db');

// SQLite n'applique pas les clés étrangères par défaut : on les active.
// Sans cette ligne, ON DELETE CASCADE sur page_tags ne ferait rien.
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite);
