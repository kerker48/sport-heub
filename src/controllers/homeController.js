// Contrôleur de l'accueil (F13). Responsable : Shahine.
// Pas besoin de try/catch : avec Express 5, si une requête échoue dans une fonction async,
// l'erreur part toute seule vers le middleware 500 de server.js.
import { db } from '../db/index.js';
import { pages, athletes } from '../db/schema.js';
import { eq, asc } from 'drizzle-orm';

// GET /
export async function accueil(req, res) {
  // 1. Les pages à la une, triées par titre (N3)
  const pagesUne = await db
    .select()
    .from(pages)
    .where(eq(pages.aLaUne, true))
    .orderBy(asc(pages.titre));

  // 2. Les athlètes à la une, triés par nom puis prénom (N3)
  const athletesUne = await db
    .select()
    .from(athletes)
    .where(eq(athletes.aLaUne, true))
    .orderBy(asc(athletes.nom), asc(athletes.prenom));

  // 3. On envoie tout ça à la vue home.hbs
  res.render('home', { titre: 'Accueil', pagesUne, athletesUne });
}
