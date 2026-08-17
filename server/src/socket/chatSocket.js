const { ObjectId } = require('mongodb');
const { verifyAccessToken } = require('../auth/tokenService');
const { getDatabase } = require('../db/mongo');

const MAX_MESSAGE_LENGTH = 2_000;
const MAX_CLIENT_MESSAGE_ID_LENGTH = 100;
const userConnections = new Map();

function userRoom(userId) {
  return `user:${userId}`;
}

function serializeMessage(message) {
  return {
    _id: String(message._id),
    clientMessageId: message.clientMessageId,
    senderId: String(message.senderId),
    receiverId: String(message.receiverId),
    message: message.message,
    time:
      message.time instanceof Date
        ? message.time.toISOString()
        : new Date(message.time).toISOString(),
  };
}

function emitActiveUsers(io) {
  io.emit('active_users', [...userConnections.keys()]);
}

function registerConnection(userId, socketId) {
  const sockets = userConnections.get(userId) || new Set();
  sockets.add(socketId);
  userConnections.set(userId, sockets);
}

function removeConnection(userId, socketId) {
  const sockets = userConnections.get(userId);

  if (!sockets) {
    return;
  }

  sockets.delete(socketId);

  if (sockets.size === 0) {
    userConnections.delete(userId);
  }
}

function registerChatSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication token is required.'));
    }

    try {
      const user = verifyAccessToken(token);
      socket.data.user = user;
      return next();
    } catch {
      return next(new Error('Authentication token is invalid or expired.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.data.user.id);

    registerConnection(userId, socket.id);
    socket.join(userRoom(userId));
    emitActiveUsers(io);

    socket.on('load_messages', async (otherUserId) => {
      const normalizedOtherUserId = String(otherUserId || '');

      if (
        !ObjectId.isValid(userId) ||
        !ObjectId.isValid(normalizedOtherUserId) ||
        normalizedOtherUserId === userId
      ) {
        socket.emit('user_messages', []);
        return;
      }

      try {
        const db = await getDatabase();
        const currentUserObjectId = new ObjectId(userId);
        const otherUserObjectId = new ObjectId(normalizedOtherUserId);

        const messages = await db
          .collection('message')
          .find({
            $or: [
              {
                senderId: currentUserObjectId,
                receiverId: otherUserObjectId,
              },
              {
                senderId: otherUserObjectId,
                receiverId: currentUserObjectId,
              },
            ],
          })
          .sort({ time: 1 })
          .limit(200)
          .toArray();

        socket.emit('user_messages', messages.map(serializeMessage));
      } catch (error) {
        console.error('Load messages error:', error);
        socket.emit('user_messages', []);
      }
    });

    socket.on('send_message', async (payload, acknowledge) => {
      const reply = typeof acknowledge === 'function' ? acknowledge : () => {};
      const receiverId = String(payload?.receiverId || '');
      const clientMessageId = String(payload?.clientMessageId || '').trim();
      const messageText = String(payload?.message || '').trim();

      if (
        !ObjectId.isValid(userId) ||
        !ObjectId.isValid(receiverId) ||
        receiverId === userId ||
        !clientMessageId ||
        clientMessageId.length > MAX_CLIENT_MESSAGE_ID_LENGTH ||
        !messageText ||
        messageText.length > MAX_MESSAGE_LENGTH
      ) {
        reply({ ok: false, error: 'Invalid message payload.' });
        return;
      }

      try {
        const db = await getDatabase();
        const receiverObjectId = new ObjectId(receiverId);
        const receiverExists = await db.collection('users').findOne(
          { _id: receiverObjectId },
          { projection: { _id: 1 } }
        );

        if (!receiverExists) {
          reply({ ok: false, error: 'The selected user does not exist.' });
          return;
        }

        const message = {
          clientMessageId,
          senderId: new ObjectId(userId),
          receiverId: receiverObjectId,
          message: messageText,
          time: new Date(),
        };

        const result = await db.collection('message').insertOne(message);
        const savedMessage = serializeMessage({
          ...message,
          _id: result.insertedId,
        });

        io.to(userRoom(receiverId)).emit('receive_message', savedMessage);
        reply({ ok: true, message: savedMessage });
      } catch (error) {
        console.error('Send message error:', error);
        reply({ ok: false, error: 'Unable to send message.' });
      }
    });

    socket.on('disconnect', () => {
      removeConnection(userId, socket.id);
      emitActiveUsers(io);
    });
  });
}

module.exports = registerChatSocket;
