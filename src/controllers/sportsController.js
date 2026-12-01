// Contrôleur des sports (lecture seule : les sports sont fixes). Responsable : Kerouann.
// F11 : pour chaque relation 1-N, une page liste les éléments liés à un sport :
//   /sports/:id          → les pages du sport     (relation Sport → Pages)
//   /sports/:id/athletes → les athlètes du sport  (relation Sport → Athlètes)
import { eq } from 'drizzle-orm';
import { db, alpha } from '../db/index.js';
import { sports, pages, athletes } from '../db/schema.js';

// GET /sports : tous les sports, triés par nom (N3)
export async function liste(req, res) {
  const tousLesSports = await db.select().from(sports).orderBy(alpha(sports.nom));
  res.render('sports/liste', { titre: 'Sports', sports: tousLesSports });
}

// GET /sports/:id : le sport et ses pages, triées par titre
export async function detail(req, res) {
  // L'id arrive de l'URL sous forme de texte ("3") : on le convertit en nombre
  const id = Number(req.params.id);

  // /sports/abc → l'id n'est pas un nombre → 400
  // return : on arrête la fonction pour ne pas répondre deux fois
  if (!Number.isInteger(id)) {
    return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  }

  // db.select() renvoie toujours un tableau : on récupère son premier élément
  const [sport] = await db.select().from(sports).where(eq(sports.id, id));

  // /sports/9999 → aucun sport avec cet id → 404
  if (!sport) {
    return res.status(404).render('erreurs/404', { titre: 'Sport introuvable', url: req.originalUrl });
  }

  // Relation 1-N : les pages dont sport_id vaut l'id de ce sport
  const pagesDuSport = await db
    .select()
    .from(pages)
    .where(eq(pages.sportId, id))
    .orderBy(alpha(pages.titre));

  res.render('sports/detail', { titre: sport.nom, sport, pages: pagesDuSport });
}

// GET /sports/:id/athletes : le sport et ses athlètes, triés par nom puis prénom
export async function athletesDuSport(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  }

  const [sport] = await db.select().from(sports).where(eq(sports.id, id));

  if (!sport) {
    return res.status(404).render('erreurs/404', { titre: 'Sport introuvable', url: req.originalUrl });
  }

  // Relation 1-N : les athlètes dont sport_id vaut l'id de ce sport
  const athletesDuSport = await db
    .select()
    .from(athletes)
    .where(eq(athletes.sportId, id))
    .orderBy(alpha(athletes.nom), alpha(athletes.prenom));

  res.render('sports/athletes', { titre: `Athlètes – ${sport.nom}`, sport, athletes: athletesDuSport });
}
