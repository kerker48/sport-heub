// Données du seed : les 6 sports (fixes, non modifiables depuis l'interface).
// Responsable : Kerouann.
// type : "collectif" ou "individuel" (toute autre valeur est refusée par la contrainte CHECK du schéma).
export const sportsData = [
  {
    nom: 'Football',
    type: 'collectif',
    description:
      'Deux équipes de onze joueurs cherchent à envoyer le ballon dans le but adverse, principalement avec les pieds.',
  },
  {
    nom: 'Basketball',
    type: 'collectif',
    description:
      'Deux équipes de cinq joueurs marquent des points en lançant le ballon dans un panier situé à 3,05 m de hauteur.',
  },
  {
    nom: 'Rugby',
    type: 'collectif',
    description:
      "Sport de contact où l'on marque en aplatissant un ballon ovale dans l'en-but adverse ou en le bottant entre les poteaux.",
  },
  {
    nom: 'Tennis',
    type: 'individuel',
    description:
      'Sport de raquette qui se joue en simple ou en double, sur terre battue, gazon ou surface dure.',
  },
  {
    nom: 'Natation',
    type: 'individuel',
    description:
      "Course dans l'eau, en bassin, selon quatre nages : papillon, dos, brasse et nage libre.",
  },
  {
    nom: 'Cyclisme',
    type: 'individuel',
    description:
      "Sport pratiqué à vélo, sur route, sur piste ou en VTT, en course d'un jour ou par étapes.",
  },
];
