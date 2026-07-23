import { Router } from 'express';
import adoptionsController from '../controllers/adoptions.controller.js';

export const buildAdoptionRouter = (controller = adoptionsController) => {
	const router = Router();

	router.get('/', controller.getAllAdoptions);
	router.get('/:aid', controller.getAdoption);
	router.post('/:uid/:pid', controller.createAdoption);

	return router;
};

const router = buildAdoptionRouter();

export default router;