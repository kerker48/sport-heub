// Contrôleur des athlètes : liste, détail, création, modification, suppression, à la une
import { db } from '../db/index.js';
import { athletes, sports } from '../db/schema.js';
import { asc, eq, getTableColumns } from 'drizzle-orm';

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
    .orderBy(asc(athletes.nom), asc(athletes.prenom))
    .all();                           // .all() renvoie un tableau

  res.render('athletes/liste', { titre: 'Athlètes', athletes: lignes });
}

// GET /athletes/:id : fiche d'un athlète avec son sport (F8)
export function detail(req, res) {
  const id = Number(req.params.id);

  // /athletes/abc : l'id n'est pas un nombre → 400
  if (!Number.isInteger(id)) {
    return res.status(400).render('erreurs/400', { titre: 'Requête invalide' });
  }

  const athlete = db
    .select({ ...getTableColumns(athletes), sportNom: sports.nom })  // toutes les colonnes + le nom du sport
    .from(athletes)
    .innerJoin(sports, eq(athletes.sportId, sports.id))
    .where(eq(athletes.id, id))
    .get();                           // .get() renvoie un seul objet (ou undefined)

  // /athletes/9999 : aucun athlète avec cet id → 404
  if (!athlete) {
    return res.status(404).render('erreurs/404', { titre: 'Athlète introuvable', url: req.originalUrl });
  }

  res.render('athletes/detail', { titre: `${athlete.prenom} ${athlete.nom}`, athlete });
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