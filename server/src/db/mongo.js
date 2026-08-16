const { MongoClient, ServerApiVersion } = require('mongodb');
const env = require('../config/env');

const client = new MongoClient(env.mongoUri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let database;

async function getDatabase() {
  if (!database) {
    await client.connect();
    database = client.db(env.dbName);
    console.log(`Connected to MongoDB database: ${env.dbName}`);
  }

  return database;
}

async function closeDatabase() {
  await client.close();
  database = undefined;
}

module.exports = {
  getDatabase,
  closeDatabase,
};
