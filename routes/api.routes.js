const express = require('express');
const tripsController = require('../controllers/trips.controller');
const calculatorController = require('../controllers/calculator.controller');
const loadItem = require('../middlewares/load-item');

const router = express.Router();

router.get('/trips', tripsController.listJson);
router.get('/trips/:id', loadItem, tripsController.showJson);
router.get('/calculate', calculatorController.calculateJson);

module.exports = router;
