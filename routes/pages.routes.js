const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('home', { title: 'Road-Trip Cost & Trips Manager' });
});

router.get('/about', (req, res) => {
  res.render('about', { title: 'About' });
});

module.exports = router;
