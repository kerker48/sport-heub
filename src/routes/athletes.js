// Routes des athlètes : associe chaque URL à une fonction du contrôleur.
// Ce fichier ne contient aucune logique, seulement des correspondances URL → fonction.
// Les chemins sont relatifs à "/athletes" (défini dans server.js).
import { Router } from 'express';
import * as controller from '../controllers/athletesController.js';

const router = Router();

router.get('/', controller.liste);                          // liste (F7)
router.get('/nouveau', controller.nouveau);                 // formulaire de création (F6) — AVANT /:id
router.post('/', controller.creer);                         // enregistre la création (F6)
router.get('/:id', controller.detail);                      // fiche (F8)
router.get('/:id/modifier', controller.formulaireModifier); // formulaire prérempli (F9)
router.post('/:id/modifier', controller.modifier);          // enregistre la modification (F9)
router.post('/:id/supprimer', controller.supprimer);        // suppression (F10)
router.post('/:id/une', controller.basculerUne);            // mettre / retirer de la une (F14)

export default router;
