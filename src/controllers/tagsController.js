// Contrôleur des tags (lecture seule : la liste des tags est fixe). Responsable : Shahine.
// Pas besoin de try/catch : avec Express 5, une erreur dans une fonction async
// part toute seule vers le middleware 500 de server.js.
import { db, alpha } from '../db/index.js';
import { tags, pages, pageTags } from '../db/schema.js';
import { eq } from 'drizzle-orm';

// GET /tags : tous les tags, triés par nom (N3)
export async function liste(req, res) {
  const tousLesTags = await db.select().from(tags).orderBy(alpha(tags.nom));
  res.render('tags/liste', { titre: 'Tags', tags: tousLesTags });
}

// GET /tags/:id : un tag et les pages qui l'utilisent (F12, côté tag)
export async function detail(req, res) {
  const id = Number(req.params.id);

  // N4 : si l'id n'est pas un nombre (ex : /tags/abc), on renvoie une erreur 400
  if (!Number.isInteger(id)) {
    return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  }

  // On cherche le tag : db.select() renvoie un tableau, on prend son premier élément
  const [tag] = await db.select().from(tags).where(eq(tags.id, id));

  // N4 : si le tag n'existe pas (ex : /tags/9999), on renvoie une erreur 404
  if (!tag) {
    return res.status(404).render('erreurs/404', { titre: 'Tag introuvable', url: req.originalUrl });
  }

  // Relation N-N : on passe par la table de liaison page_tags pour trouver les pages du tag.
  // On choisit les colonnes à garder, sinon on recevrait aussi celles de page_tags.
  const pagesLiees = await db
    .select({
      id: pages.id,
      titre: pages.titre,
      resume: pages.resume,
      fiabilite: pages.fiabilite,
      officielle: pages.officielle,
    })
    .from(pages)
    .innerJoin(pageTags, eq(pageTags.pageId, pages.id))
    .where(eq(pageTags.tagId, id))
    .orderBy(alpha(pages.titre));

  res.render('tags/detail', { titre: tag.nom, tag, pages: pagesLiees });
}
