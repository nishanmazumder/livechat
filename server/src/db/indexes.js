const { getDatabase } = require('./mongo');

async function ensureIndexes() {
  const db = await getDatabase();

  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ username: 1 }, { unique: true }),
    db.collection('message').createIndex({ senderId: 1, receiverId: 1, time: 1 }),
    db.collection('message').createIndex({ receiverId: 1, senderId: 1, time: 1 }),
  ]);
}

module.exports = ensureIndexes;
