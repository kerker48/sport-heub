// Routes des athlètes : URL → fonctions de athletesController. Responsable : Ryan.
// Routes des athlètes : associe chaque URL à une fonction du contrôleur.
// Ce fichier ne contient aucune logique, seulement des correspondances URL → fonction.
import { Router } from 'express';
import * as controller from '../controllers/athletesController.js';

const router = Router();

// Les chemins sont relatifs à "/athletes" (défini dans server.js)
router.get('/', controller.liste);        // GET /athletes
router.get('/:id', controller.detail);    // GET /athletes/:id
// À venir : /nouveau (à placer AVANT /:id), création, modifier, supprimer, une

export default router;