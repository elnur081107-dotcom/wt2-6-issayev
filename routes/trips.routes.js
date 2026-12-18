const express = require('express');
const tripsController = require('../controllers/trips.controller');
const { tripSchema } = require('../services/trips.service');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');

const router = express.Router();

router.get('/', tripsController.listPage);
router.get('/new', tripsController.showNewForm);
router.post('/', validate(tripSchema), tripsController.createTrip);

router.get('/:id', loadItem, tripsController.showPage);
router.get('/:id/edit', loadItem, tripsController.showEditForm);
router.post('/:id', loadItem, validate(tripSchema), tripsController.updateTrip);
router.post('/:id/delete', loadItem, tripsController.deleteTrip);

module.exports = router;
