const { getDatabase } = require('./mongo');

async function ensureIndexes() {
  const db = await getDatabase();

  const indexes = [
    {
      collection: 'users',
      key: { email: 1 },
      options: { unique: true },
    },
    {
      collection: 'users',
      key: { username: 1 },
      options: { unique: true },
    },
    {
      collection: 'message',
      key: { senderId: 1, receiverId: 1, time: 1 },
      options: {},
    },
    {
      collection: 'message',
      key: { receiverId: 1, senderId: 1, time: 1 },
      options: {},
    },
  ];

  for (const index of indexes) {
    const collection = db.collection(index.collection);

    const existingIndexes = await collection.listIndexes().toArray();

    const exists = existingIndexes.some((existing) => {
      return JSON.stringify(existing.key) === JSON.stringify(index.key);
    });

    if (!exists) {
      await collection.createIndex(index.key, index.options);

      console.log(
        `Created index on ${index.collection}:`,
        index.key
      );
    } else {
      console.log(
        `Index already exists on ${index.collection}:`,
        index.key
      );
    }
  }
}

module.exports = ensureIndexes;