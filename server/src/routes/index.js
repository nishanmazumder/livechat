const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({ service: 'ChayerCup API', status: 'ok' });
});

router.use(authRoutes);
router.use(userRoutes);

module.exports = router;
