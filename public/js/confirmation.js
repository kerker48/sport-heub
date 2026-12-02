// Boîte de confirmation avant une suppression, dans le style du site.
// Remplace confirm() : la fenêtre native du navigateur ne peut pas être mise en forme en CSS.
// Utilisation dans une vue : <form method="POST" action="…" data-confirmer="Supprimer cette page ?">
// Chargé avec defer dans le layout : le DOM est déjà construit quand ce code s'exécute.

const boite = document.getElementById('confirmation');           // le <dialog> du layout
const message = document.getElementById('confirmation-message');
const boutonValider = document.getElementById('confirmation-valider');
const boutonAnnuler = document.getElementById('confirmation-annuler');
let formulaireEnAttente = null; // le formulaire à envoyer si l'utilisateur confirme

// Pour chaque formulaire qui demande une confirmation…
document.querySelectorAll('form[data-confirmer]').forEach((formulaire) => {
  formulaire.addEventListener('submit', (event) => {
    event.preventDefault();                               // on bloque l'envoi normal
    formulaireEnAttente = formulaire;
    message.textContent = formulaire.dataset.confirmer;   // textContent : pas d'injection de HTML
    boite.showModal();                                    // ouvre la boîte par-dessus la page
  });
});

// « Supprimer » : on envoie le formulaire (submit() ne redéclenche pas l'événement submit)
boutonValider.addEventListener('click', () => {
  boite.close();
  if (formulaireEnAttente) formulaireEnAttente.submit();
});

// « Annuler » : on ferme simplement la boîte, rien n'est envoyé (la touche Échap fait pareil)
boutonAnnuler.addEventListener('click', () => {
  formulaireEnAttente = null;
  boite.close();
});
