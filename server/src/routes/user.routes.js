const express = require('express');
const authenticateToken = require('../middleware/authenticateToken');
const { getDatabase } = require('../db/mongo');

const router = express.Router();

router.get('/users', authenticateToken, async (_req, res) => {
  try {
    const db = await getDatabase();
    const users = await db
      .collection('users')
      .find({}, { projection: { password: 0 } })
      .sort({ username: 1 })
      .toArray();

      console.log('Users retrieved:', users);

    return res.json(
      users.map((user) => ({
        ...user,
        _id: String(user._id),
      }))
    );
  } catch (error) {
    console.error('Users error:', error);
    return res.status(500).json({ error: 'Unable to load users.' });
  }
});

module.exports = router;
