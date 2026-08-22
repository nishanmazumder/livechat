const http = require('http');
const { Server } = require('socket.io');
const createApp = require('./app');
const env = require('./config/env');
const { getDatabase } = require('./db/mongo');
const ensureIndexes = require('./db/indexes');
const registerChatSocket = require('./socket/chatSocket');

async function startServer() {
  await getDatabase();
  // await ensureIndexes();

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientOrigin,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  registerChatSocket(io);

  httpServer.listen(env.port, () => {
    console.log(`ChayerCup server running on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
