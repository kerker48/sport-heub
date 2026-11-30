// Seed : remplit la base avec les données de départ (D4).
// Lancé par `npm run seed`, ou par `npm run setup` juste après les migrations.
// Responsable : Kerouann.
//
// Les données sont dans src/db/data/. Le sport et les tags y sont écrits par leur NOM :
// les id n'existent qu'une fois les lignes insérées, c'est ce script qui fait la traduction.
import { db } from './index.js';
import { sports, tags, pages, athletes, pageTags } from './schema.js';
import { sportsData } from './data/sports.js';
import { tagsData } from './data/tags.js';
import { pagesData } from './data/pages.js';
import { athletesData } from './data/athletes.js';

// 1. Pas de doublons : si la table sports contient déjà des lignes,
//    la base a déjà été remplie → on s'arrête sans rien faire.
const sportsExistants = await db.select().from(sports);
if (sportsExistants.length > 0) {
  console.log('Seed : la base contient déjà des données, rien à faire.');
  process.exit(0); // 0 = fin normale, npm run setup continue sans erreur
}

// 2. Tout est inséré dans une transaction : c'est « tout ou rien ».
//    Si une insertion échoue (ex. un nom de sport mal écrit), tout est annulé.
//    Avec better-sqlite3, la transaction est synchrone : on termine donc chaque
//    requête par .all() (renvoie les lignes) ou .run() (exécute sans rien renvoyer), sans await.
db.transaction((tx) => {
  // Sports et tags. returning() renvoie les lignes créées, avec l'id choisi par SQLite.
  const sportsCrees = tx.insert(sports).values(sportsData).returning().all();
  const tagsCrees = tx.insert(tags).values(tagsData).returning().all();

  // Dictionnaires « nom → id », ex. idSport['Rugby'] = 3
  const idSport = {};
  for (const sport of sportsCrees) {
    idSport[sport.nom] = sport.id;
  }
  const idTag = {};
  for (const tag of tagsCrees) {
    idTag[tag.nom] = tag.id;
  }

  // Pages (entité A), puis leurs liens avec les tags (relation N-N, table page_tags)
  for (const page of pagesData) {
    const [pageCreee] = tx
      .insert(pages)
      .values({
        titre: page.titre,
        resume: page.resume,
        contenu: page.contenu,
        fiabilite: 'verifie', // les fiches de départ sont vérifiées…
        officielle: true, // … et officielles
        aLaUne: page.aLaUne,
        sportId: idSport[page.sport],
      })
      .returning()
      .all();

    for (const nomTag of page.tags) {
      tx.insert(pageTags).values({ pageId: pageCreee.id, tagId: idTag[nomTag] }).run();
    }
  }

  // Athlètes (entité B)
  for (const athlete of athletesData) {
    tx.insert(athletes)
      .values({
        nom: athlete.nom,
        prenom: athlete.prenom,
        nationalite: athlete.nationalite,
        dateNaissance: athlete.dateNaissance,
        poste: athlete.poste,
        biographie: athlete.biographie,
        fiabilite: 'verifie',
        officiel: true,
        aLaUne: athlete.aLaUne,
        sportId: idSport[athlete.sport],
      })
      .run();
  }
});

console.log(
  `Seed terminé : ${sportsData.length} sports, ${tagsData.length} tags, ` +
    `${pagesData.length} pages, ${athletesData.length} athlètes.`,
);
