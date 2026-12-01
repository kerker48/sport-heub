// Contrôleur des athlètes : liste, détail, création, modification, suppression, à la une
import { db, alpha } from '../db/index.js';
import { athletes, sports } from '../db/schema.js';
import { eq, getTableColumns } from 'drizzle-orm';

// ---------- Petites fonctions utilitaires ----------

// Transforme l'id de l'URL en nombre. Renvoie null si ce n'est pas un entier (/athletes/abc).
function lireId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

// Liste de tous les sports, triés par nom : sert au menu déroulant du formulaire
function listeSports() {
  return db.select().from(sports).orderBy(alpha(sports.nom)).all();
}

// Récupère un athlète par son id (undefined s'il n'existe pas)
function trouverAthlete(id) {
  return db.select().from(athletes).where(eq(athletes.id, id)).get();
}

// Récupère les champs envoyés par le formulaire (req.body) et les nettoie
function lireFormulaire(body) {
  return {
    nom: (body.nom ?? '').trim(),
    prenom: (body.prenom ?? '').trim(),
    nationalite: (body.nationalite ?? '').trim(),
    dateNaissance: (body.dateNaissance ?? '').trim(),
    poste: (body.poste ?? '').trim(),
    biographie: (body.biographie ?? '').trim(),
    fiabilite: body.fiabilite,
    // Une case à cocher non cochée n'est pas envoyée du tout : elle vaut "on" seulement si cochée
    aLaUne: body.aLaUne === 'on',
    sportId: Number(body.sportId),   // le formulaire envoie du texte ("3"), la base attend un nombre
  };
}

// Valide les données ET vérifie que le sport choisi existe vraiment en base
function verifier(donnees) {
  const erreurs = validerAthlete(donnees);
  if (erreurs.length === 0) {
    const sport = db.select().from(sports).where(eq(sports.id, donnees.sportId)).get();
    if (!sport) erreurs.push("Le sport choisi n'existe pas.");
  }
  return erreurs;
}

// ---------- Liste et détail ----------

// GET /athletes : liste de tous les athlètes, triés par nom puis prénom (F7, N3)
export function liste(req, res) {
  const lignes = db
    .select({
      id: athletes.id,
      nom: athletes.nom,
      prenom: athletes.prenom,
      poste: athletes.poste,
      fiabilite: athletes.fiabilite,
      sportId: athletes.sportId,
      sportNom: sports.nom,           // récupéré grâce à la jointure
    })
    .from(athletes)
    .innerJoin(sports, eq(athletes.sportId, sports.id))  // relie chaque athlète à son sport
    .orderBy(alpha(athletes.nom), alpha(athletes.prenom))
    .all();                           // .all() renvoie un tableau

  res.render('athletes/liste', { titre: 'Athlètes', athletes: lignes });
}

// GET /athletes/:id : fiche d'un athlète avec son sport (F8)
export function detail(req, res) {
  const id = lireId(req);
  if (id === null) return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });   // /athletes/abc

  const athlete = db
    .select({ ...getTableColumns(athletes), sportNom: sports.nom })  // toutes les colonnes + le nom du sport
    .from(athletes)
    .innerJoin(sports, eq(athletes.sportId, sports.id))
    .where(eq(athletes.id, id))
    .get();                           // .get() renvoie un seul objet (ou undefined)

  if (!athlete) return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });      // /athletes/9999

  res.render('athletes/detail', { titre: `${athlete.prenom} ${athlete.nom}`, athlete });
}

// ---------- Création (F6) ----------

// GET /athletes/nouveau : formulaire vide
export function nouveau(req, res) {
  res.render('athletes/formulaire', {
    titre: 'Nouvel athlète',
    athlete: { fiabilite: 'non_verifie' },   // valeur choisie par défaut dans le menu
    sports: listeSports(),
  });
}

// POST /athletes : enregistre le nouvel athlète
export function creer(req, res) {
  const donnees = lireFormulaire(req.body);
  const erreurs = verifier(donnees);

  // Formulaire invalide : on le réaffiche avec les erreurs ET ce que l'utilisateur a tapé
  if (erreurs.length > 0) {
    return res.status(400).render('athletes/formulaire', { titre: 'Nouvel athlète', athlete: donnees, sports: listeSports(), erreurs });
  }

  const nouvel = db
    .insert(athletes)
    .values({ ...donnees, officiel: false })   // créé par un utilisateur : pas une fiche officielle
    .returning()                               // renvoie la ligne insérée (avec son id)
    .get();

  res.redirect(`/athletes/${nouvel.id}`);      // on affiche la fiche qui vient d'être créée
}

// ---------- Modification (F9) ----------

// GET /athletes/:id/modifier : formulaire prérempli
export function formulaireModifier(req, res) {
  const id = lireId(req);
  if (id === null) return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });

  const athlete = trouverAthlete(id);
  if (!athlete) return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });

  res.render('athletes/formulaire', { titre: `Modifier ${athlete.prenom} ${athlete.nom}`, athlete, sports: listeSports() });
}

// POST /athletes/:id/modifier : enregistre les modifications
export function modifier(req, res) {
  const id = lireId(req);
  if (id === null) return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  if (!trouverAthlete(id)) return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });

  const donnees = lireFormulaire(req.body);
  const erreurs = verifier(donnees);

  if (erreurs.length > 0) {
    // On remet l'id pour que le formulaire reste en mode « modification »
    return res.status(400).render('athletes/formulaire', { titre: 'Modifier un athlète', athlete: { ...donnees, id }, sports: listeSports(), erreurs });
  }

  db.update(athletes)
    .set({ ...donnees, officiel: false })   // une fiche modifiée n'est plus la version officielle
    .where(eq(athletes.id, id))
    .run();

  res.redirect(`/athletes/${id}`);
}

// ---------- Suppression (F10) ----------

// POST /athletes/:id/supprimer
export function supprimer(req, res) {
  const id = lireId(req);
  if (id === null) return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });

  const resultat = db.delete(athletes).where(eq(athletes.id, id)).run();
  // changes = nombre de lignes supprimées : 0 veut dire que l'athlète n'existait pas
  if (resultat.changes === 0) return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });

  res.redirect('/athletes');
}

// ---------- Mise à la une (F14) ----------

// POST /athletes/:id/une : met à la une, ou retire de la une
export function basculerUne(req, res) {
  const id = lireId(req);
  if (id === null) return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });

  const athlete = trouverAthlete(id);
  if (!athlete) return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });

  db.update(athletes)
    .set({ aLaUne: !athlete.aLaUne })   // inverse la valeur actuelle
    .where(eq(athletes.id, id))
    .run();

  res.redirect(`/athletes/${id}`);
}

// ---------- Validation du formulaire ----------

// Noms affichés dans les messages d'erreur
const LIBELLES = {
  nom: 'Nom', prenom: 'Prénom', nationalite: 'Nationalité',
  dateNaissance: 'Date de naissance', poste: 'Poste', biographie: 'Biographie', sportId: 'Sport',
};

// Vérifie les données envoyées par le formulaire athlète.
// Renvoie un tableau de messages d'erreur (vide si tout est correct).
export function validerAthlete(donnees) {
  const erreurs = [];

  // Champs obligatoires : ni absents, ni remplis d'espaces
  for (const champ of Object.keys(LIBELLES)) {
    if (!donnees[champ] || String(donnees[champ]).trim() === '') {
      erreurs.push(`Le champ « ${LIBELLES[champ]} » est obligatoire.`);
    }
  }

  // Date au format AAAA-MM-JJ (celui envoyé par <input type="date">)
  if (donnees.dateNaissance && !/^\d{4}-\d{2}-\d{2}$/.test(donnees.dateNaissance)) {
    erreurs.push('La date de naissance doit être au format AAAA-MM-JJ.');
  }

  // Fiabilité : uniquement les 3 valeurs autorisées
  if (!['verifie', 'non_verifie', 'fake'].includes(donnees.fiabilite)) {
    erreurs.push('La fiabilité choisie est invalide.');
  }

  return erreurs;
}
