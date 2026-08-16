const jwt = require('jsonwebtoken');
const env = require('../config/env');

const refreshTokens = new Set();

function createTokenPayload(user) {
  return {
    id: String(user._id || user.id),
    username: user.username,
    email: user.email,
  };
}

function generateAccessToken(user) {
  return jwt.sign(createTokenPayload(user), env.accessTokenSecret, {
    expiresIn: '1h',
  });
}

function generateRefreshToken(user) {
  const token = jwt.sign(createTokenPayload(user), env.refreshTokenSecret, {
    expiresIn: '7d',
  });

  refreshTokens.add(token);
  return token;
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.accessTokenSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.refreshTokenSecret);
}

function hasRefreshToken(token) {
  return refreshTokens.has(token);
}

function revokeRefreshToken(token) {
  refreshTokens.delete(token);
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hasRefreshToken,
  revokeRefreshToken,
};
