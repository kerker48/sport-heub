// Données du seed : les pages.
// Chacun ajoute les siennes à la suite dans le tableau.
// "sport" et "tags" contiennent des NOMS, écrits exactement comme dans sports.js et tags.js.
export const pagesData = [
  // ---------- Rugby (Ryan) ----------
  {
    titre: 'Les règles du rugby à XV',
    resume: 'Les bases pour comprendre un match de rugby à XV.',
    contenu:
      "Un match de rugby à XV oppose deux équipes de quinze joueurs pendant deux mi-temps de 40 minutes. " +
      "Le but est de porter le ballon ovale derrière la ligne adverse et de l'aplatir pour marquer un essai, qui rapporte 5 points. " +
      "Après un essai, la transformation au pied rapporte 2 points ; une pénalité ou un drop en rapportent 3. " +
      "La passe à la main doit toujours aller vers l'arrière : une passe vers l'avant est une faute (un « en-avant »).",
    sport: 'Rugby',
    tags: ['Règles'],
    aLaUne: false,
  },
  {
    titre: 'Le Tournoi des Six Nations',
    resume: "La plus ancienne compétition internationale de rugby, disputée chaque hiver en Europe.",
    contenu:
      "Le Tournoi est né en 1883 sous le nom de Home Nations Championship, entre l'Angleterre, l'Écosse, l'Irlande et le pays de Galles. " +
      "La France le rejoint en 1910 et il devient le Tournoi des Cinq Nations. " +
      "Avec l'arrivée de l'Italie en 2000, il prend son nom actuel de Tournoi des Six Nations. " +
      "Une équipe qui gagne tous ses matchs réalise le Grand Chelem ; celle qui les perd tous reçoit la « cuillère de bois ».",
    sport: 'Rugby',
    tags: ['Compétitions', 'Histoire'],
    aLaUne: false,
  },

  // ---------- Cyclisme (Ryan) ----------
  {
    titre: 'Histoire du Tour de France',
    resume: 'De 1903 à aujourd’hui, la plus célèbre course cycliste du monde.',
    contenu:
      "Le Tour de France est créé en 1903 par Henri Desgrange et le journal L'Auto, pour faire vendre le quotidien. " +
      "Le premier vainqueur est le Français Maurice Garin. " +
      "Le maillot jaune, qui distingue le leader du classement général, apparaît en 1919. " +
      "Le record de victoires est de cinq, partagé par Jacques Anquetil, Eddy Merckx, Bernard Hinault et Miguel Indurain.",
    sport: 'Cyclisme',
    tags: ['Histoire', 'Compétitions', 'Records'],
    aLaUne: true,
  },

  // ---------- Tennis, Natation (Kerouann) ----------
  {
    titre: 'Le Grand Chelem',
    resume: 'Les quatre tournois les plus prestigieux du tennis.',
    contenu:
      "Le Grand Chelem regroupe quatre tournois : l'Open d'Australie (en janvier, sur dur), Roland-Garros (au printemps, sur terre battue), Wimbledon (en été, sur gazon) et l'US Open (à la fin de l'été, sur dur). " +
      "Ce sont les seuls tournois où les matchs masculins se jouent en trois sets gagnants. " +
      "Remporter les quatre la même année s'appelle réaliser le Grand Chelem calendaire.",
    sport: 'Tennis',
    tags: ['Compétitions', 'Histoire'],
    aLaUne: false,
  },
  {
    titre: "Le match le plus long de l'histoire",
    resume: 'Isner contre Mahut, Wimbledon 2010 : 11 heures et 5 minutes de jeu.',
    contenu:
      "Au premier tour de Wimbledon 2010, l'Américain John Isner affronte le Français Nicolas Mahut. " +
      "Le match dure 11 heures et 5 minutes, réparties sur trois jours. " +
      "Le cinquième set se termine sur le score de 70 jeux à 68 en faveur d'Isner. " +
      "Ce record a poussé les tournois du Grand Chelem à ajouter un jeu décisif dans la dernière manche.",
    sport: 'Tennis',
    tags: ['Records', 'Insolite'],
    aLaUne: true,
  },
  {
    titre: 'Les combinaisons interdites depuis 2010',
    resume: 'Quand le maillot de bain faisait tomber les records du monde.',
    contenu:
      "En 2008 et 2009, des combinaisons intégrales en polyuréthane améliorent la flottaison et la glisse des nageurs. " +
      "Des dizaines de records du monde tombent, notamment aux championnats du monde de Rome en 2009. " +
      "La fédération internationale de natation les interdit à partir de 2010 : depuis, les maillots doivent être en tissu textile et ne pas couvrir tout le corps.",
    sport: 'Natation',
    tags: ['Matériel', 'Records', 'Insolite'],
    aLaUne: false,
  },
];
