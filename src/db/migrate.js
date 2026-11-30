// Applique les migrations du dossier drizzle/ sur sportheub.db (commande : npm run db:migrate).
// Crée la base si elle n'existe pas ; ne fait rien si elle est déjà à jour.
// Responsable : Kerouann.
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index.js';

migrate(db, { migrationsFolder: './drizzle' });

console.log('Migrations appliquées.');
