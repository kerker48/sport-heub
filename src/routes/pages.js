// Routes des pages : URL → fonctions de pagesController. Responsable : Lucas.
import { Router } from 'express';
import * as controller from '../controllers/pagesController.js';

const router = Router();

router.get('/', controller.liste);
router.get('/nouvelle', controller.formulaireCreation);
router.post('/', controller.creer);
router.get('/:id', controller.detail);
router.get('/:id/modifier', controller.formulaireModification);
router.post('/:id/modifier', controller.modifier);
router.post('/:id/supprimer', controller.supprimer);
router.post('/:id/une', controller.basculerUne);
export default router;