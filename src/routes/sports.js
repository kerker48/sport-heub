// Routes des sports : uniquement URL → fonction du contrôleur. Responsable : Kerouann.
// Monté sur /sports dans server.js : '/' correspond donc à /sports.
import { Router } from 'express';
import * as sportsController from '../controllers/sportsController.js';

const router = Router();
router.get('/', sportsController.liste);
router.get('/:id', sportsController.detail);
router.get('/:id/athletes', sportsController.athletesDuSport);
export default router;
