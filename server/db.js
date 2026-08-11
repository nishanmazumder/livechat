const { MongoClient, ServerApiVersion } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config();

const DB_PASS = process.env.DB_PASS;
// const DB_URL = `mongodb+srv://btiahwpweb:${DB_PASS}@cluster0.9nknrlk.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
// const DB_URL = `mongodb+srv://root:yqJFsPmX39u*mhc@cluster0.algbwlv.mongodb.net/books-collection?retryWrites=true&w=majority&appName=Cluster0`;
// const DB_URL = `mongodb+srv://root:zjsCz1Gl6wbLaCxh@cluster0.algbwlv.mongodb.net/?appName=Cluster0`;
const DB_URL = `mongodb://root:zjsCz1Gl6wbLaCxh@ac-hjt0miw-shard-00-00.algbwlv.mongodb.net:27017,ac-hjt0miw-shard-00-01.algbwlv.mongodb.net:27017,ac-hjt0miw-shard-00-02.algbwlv.mongodb.net:27017/?ssl=true&replicaSet=atlas-cbae1f-shard-0&authSource=admin&appName=Cluster0`;
let db;
const client = new MongoClient(DB_URL, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function dbConnect() {
    if (!db) {
        try {
            await client.connect();
            // db = client.db('sample_mflix');
            db = client.db("books-collection");
            console.log("✅ Connected to MongoDB");
        } catch (error) {
            console.error("❌ MongoDB Connection Error:", error);
            process.exit(1);
        }
    }
    return db;
}

module.exports = dbConnect;