// Contrôleur des pages : liste, détail, création, modification, suppression, à la une (F1-F5, F12, F14).
// Responsable : Lucas.
import { db, alpha } from '../db/index.js';
import { pages, sports, tags, pageTags } from '../db/schema.js';
import { eq } from 'drizzle-orm';

// Les 3 valeurs autorisées pour la fiabilité (valeur stockée en base + libellé affiché)
const FIABILITES = [
  { valeur: 'verifie', libelle: 'Vérifié' },
  { valeur: 'non_verifie', libelle: 'Non vérifié' },
  { valeur: 'fake', libelle: 'Fake / parodie' },
];

// Valeurs d'un formulaire de création : tout est vide
const VALEURS_VIDES = {
  titre: '', resume: '', contenu: '', fiabilite: 'non_verifie',
  sportId: null, aLaUne: false, tagIds: [],
};

// GET /pages : liste triée par titre (F2, N3)
export function liste(req, res) {
  const lignes = db
    .select({
      id: pages.id, titre: pages.titre, resume: pages.resume,
      fiabilite: pages.fiabilite, officielle: pages.officielle,
      sportId: pages.sportId, sportNom: sports.nom, // sportNom vient de la jointure
    })
    .from(pages)
    .innerJoin(sports, eq(pages.sportId, sports.id)) // relie chaque page à son sport
    .orderBy(alpha(pages.titre))                       // N3 : ordre alphabétique
    .all();                                          // .all() renvoie un tableau

  res.render('pages/liste', { titre: 'Pages', pages: lignes });
}

// GET /pages/:id : détail avec sport et tags (F3, F12)
export function detail(req, res) {
  const id = Number(req.params.id);

  // /pages/abc : l'id n'est pas un nombre → 400 (N4)
  if (!Number.isInteger(id)) {
    return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  }

  const page = db.select().from(pages).where(eq(pages.id, id)).get(); // .get() = une ligne ou undefined

  // /pages/9999 : aucune page avec cet id → 404 (N4)
  if (!page) {
    return res.status(404).render('erreurs/404', { titre: 'Page introuvable', url: req.originalUrl });
  }

  const sport = db.select().from(sports).where(eq(sports.id, page.sportId)).get();

  // Relation N-N : on passe par la table de liaison page_tags pour retrouver les tags
  const tagsDeLaPage = db
    .select({ id: tags.id, nom: tags.nom })
    .from(pageTags)
    .innerJoin(tags, eq(pageTags.tagId, tags.id))
    .where(eq(pageTags.pageId, id))
    .orderBy(alpha(tags.nom))
    .all();

  res.render('pages/detail', { titre: page.titre, page, sport, tags: tagsDeLaPage });
}

// ---------- Formulaire (création et modification) ----------

// Prépare les variables de formulaire.hbs ("selected" et "checked" sont calculés ici,
// la vue n'a plus qu'à les afficher)
function vueFormulaire(titre, action, valeurs, erreurs) {
  const tousLesSports = db.select().from(sports).orderBy(alpha(sports.nom)).all();
  const tousLesTags = db.select().from(tags).orderBy(alpha(tags.nom)).all();
  return {
    titre, action, valeurs, erreurs,
    fiabilites: FIABILITES.map((f) => ({ ...f, selected: f.valeur === valeurs.fiabilite })),
    sports: tousLesSports.map((s) => ({ ...s, selected: s.id === valeurs.sportId })),
    tags: tousLesTags.map((t) => ({ ...t, checked: valeurs.tagIds.includes(t.id) })),
  };
}

// Validation : transforme req.body en valeurs propres + liste d'erreurs
function lireFormulaire(body) {
  const valeurs = {
    titre: (body.titre ?? '').trim(),   // trim() retire les espaces au début et à la fin
    resume: (body.resume ?? '').trim(),
    contenu: (body.contenu ?? '').trim(),
    fiabilite: body.fiabilite,
    sportId: Number(body.sportId),      // un formulaire envoie toujours du texte
    aLaUne: body.aLaUne === 'on',       // case cochée = "on", décochée = rien du tout
    // Une case tags cochée arrive en chaîne, plusieurs en tableau : on normalise en tableau.
    // new Set(...) retire les doublons (la clé primaire de page_tags doit rester unique).
    tagIds: [...new Set([].concat(body.tags ?? []).map(Number))],
  };

  const erreurs = [];
  if (!valeurs.titre) erreurs.push('Le titre est obligatoire.');
  if (!valeurs.resume) erreurs.push('Le résumé est obligatoire.');
  if (!valeurs.contenu) erreurs.push('Le contenu est obligatoire.');
  if (!FIABILITES.some((f) => f.valeur === valeurs.fiabilite)) {
    erreurs.push('La fiabilité choisie est invalide.');
  }
  // On ne fait pas confiance au navigateur : sport et tags doivent exister en base
  const sport = db.select().from(sports).where(eq(sports.id, valeurs.sportId)).get();
  if (!sport) erreurs.push('Veuillez choisir un sport.');
  const idsTags = db.select({ id: tags.id }).from(tags).all().map((t) => t.id);
  if (!valeurs.tagIds.every((id) => idsTags.includes(id))) {
    erreurs.push('Un des tags choisis est invalide.');
  }
  return { valeurs, erreurs };
}

// GET /pages/nouvelle : formulaire vide (F1)
export function formulaireCreation(req, res) {
  res.render('pages/formulaire', vueFormulaire('Créer une page', '/pages', VALEURS_VIDES, []));
}

// POST /pages : enregistre la nouvelle page et ses tags (F1, F12)
export function creer(req, res) {
  const { valeurs, erreurs } = lireFormulaire(req.body);

  // Titre unique : message clair (la contrainte UNIQUE de la base reste une sécurité)
  if (valeurs.titre) {
    const existante = db.select({ id: pages.id }).from(pages).where(eq(pages.titre, valeurs.titre)).get();
    if (existante) erreurs.push('Une page porte déjà ce titre.');
  }

  // Formulaire invalide : statut 400 mais on réaffiche le formulaire avec la saisie (N4)
  if (erreurs.length > 0) {
    return res.status(400).render('pages/formulaire',
      vueFormulaire('Créer une page', '/pages', valeurs, erreurs));
  }

  // Transaction : la page et ses tags sont enregistrés ensemble, ou pas du tout
  const idCree = db.transaction((tx) => {
    const [page] = tx
      .insert(pages)
      .values({
        titre: valeurs.titre, resume: valeurs.resume, contenu: valeurs.contenu,
        fiabilite: valeurs.fiabilite, aLaUne: valeurs.aLaUne, sportId: valeurs.sportId,
        // officielle : faux par défaut dans schema.js, seul le seed la met à vrai
      })
      .returning()
      .all();
    for (const tagId of valeurs.tagIds) {
      tx.insert(pageTags).values({ pageId: page.id, tagId }).run();
    }
    return page.id;
  });

  res.redirect(`/pages/${idCree}`); // redirect après un POST réussi : un F5 ne recrée pas la page
}

// ---------- Modification, suppression, à la une ----------

// Cherche la page désignée par l'URL. Renvoie la page, ou null après avoir déjà répondu
// par une erreur 400 (id non numérique) ou 404 (id inexistant). Évite de répéter ces tests.
function trouverPage(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
    return null;
  }
  const page = db.select().from(pages).where(eq(pages.id, id)).get();
  if (!page) {
    res.status(404).render('erreurs/404', { titre: 'Page introuvable', url: req.originalUrl });
    return null;
  }
  return page;
}

// GET /pages/:id/modifier : formulaire pré-rempli (F4)
export function formulaireModification(req, res) {
  const page = trouverPage(req, res);
  if (!page) return; // trouverPage a déjà envoyé la réponse d'erreur : on s'arrête

  // Les tags actuels de la page, pour pré-cocher les cases (F12)
  const tagIds = db
    .select({ tagId: pageTags.tagId })
    .from(pageTags)
    .where(eq(pageTags.pageId, page.id))
    .all()
    .map((ligne) => ligne.tagId);

  const valeurs = {
    titre: page.titre, resume: page.resume, contenu: page.contenu,
    fiabilite: page.fiabilite, sportId: page.sportId, aLaUne: page.aLaUne, tagIds,
  };
  res.render('pages/formulaire',
    vueFormulaire('Modifier la page', `/pages/${page.id}/modifier`, valeurs, []));
}

// POST /pages/:id/modifier : met à jour la page et remplace ses tags (F4, F12)
export function modifier(req, res) {
  const page = trouverPage(req, res);
  if (!page) return;

  const { valeurs, erreurs } = lireFormulaire(req.body);

  // Titre unique, mais la page peut garder son propre titre : on ignore sa propre ligne
  if (valeurs.titre) {
    const existante = db.select({ id: pages.id }).from(pages).where(eq(pages.titre, valeurs.titre)).get();
    if (existante && existante.id !== page.id) erreurs.push('Une page porte déjà ce titre.');
  }

  if (erreurs.length > 0) {
    return res.status(400).render('pages/formulaire',
      vueFormulaire('Modifier la page', `/pages/${page.id}/modifier`, valeurs, erreurs));
  }

  // Transaction : si une étape échoue, rien n'est modifié
  db.transaction((tx) => {
    tx.update(pages)
      .set({
        titre: valeurs.titre, resume: valeurs.resume, contenu: valeurs.contenu,
        fiabilite: valeurs.fiabilite, aLaUne: valeurs.aLaUne, sportId: valeurs.sportId,
        officielle: false,            // modifiée par un utilisateur : n'est plus « officielle »
        dateModification: new Date(), // date de modification mise à jour automatiquement
      })
      .where(eq(pages.id, page.id))
      .run();

    // F12 : on supprime tous les liens de la page, puis on réinsère ceux cochés
    tx.delete(pageTags).where(eq(pageTags.pageId, page.id)).run();
    for (const tagId of valeurs.tagIds) {
      tx.insert(pageTags).values({ pageId: page.id, tagId }).run();
    }
  });

  res.redirect(`/pages/${page.id}`);
}

// POST /pages/:id/supprimer : supprime la page (F5)
export function supprimer(req, res) {
  const page = trouverPage(req, res);
  if (!page) return;

  // ON DELETE CASCADE (+ PRAGMA foreign_keys = ON dans db/index.js)
  // supprime automatiquement les lignes de page_tags liées à cette page
  db.delete(pages).where(eq(pages.id, page.id)).run();

  res.redirect('/pages');
}

// POST /pages/:id/une : inverse la valeur de a_la_une (F14)
export function basculerUne(req, res) {
  const page = trouverPage(req, res);
  if (!page) return;

  // ! inverse le booléen : vrai devient faux, faux devient vrai
  db.update(pages).set({ aLaUne: !page.aLaUne }).where(eq(pages.id, page.id)).run();

  res.redirect(`/pages/${page.id}`);
}