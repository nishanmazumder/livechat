const express = require('express');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { getDatabase } = require('../db/mongo');
const {
  generateAccessToken,
  generateRefreshToken,
  hasRefreshToken,
  revokeRefreshToken,
  verifyRefreshToken,
} = require('../auth/tokenService');

const router = express.Router();
const REFRESH_COOKIE = 'refreshToken';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  };
}

router.post('/register', async (req, res) => {
  try {
    const username = req.body?.username?.trim();
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;

    if (!username || !email || typeof password !== 'string') {
      return res
        .status(400)
        .json({ error: 'Username, email, and password are required.' });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Password must contain at least 8 characters.' });
    }

    const db = await getDatabase();
    const existingUser = await db.collection('users').findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: 'Username or email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.collection('users').insertOne({
      username,
      email,
      password: passwordHash,
      createdAt: new Date(),
    });

    return res.status(201).json({ message: 'User created successfully.' });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Unable to create user.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;

    if (!email || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const db = await getDatabase();
    const user = await db.collection('users').findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie(REFRESH_COOKIE, refreshToken, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ accessToken });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Unable to log in.' });
  }
});

router.post('/refresh', (req, res) => {
  const refreshToken = req.cookies[REFRESH_COOKIE];

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token is required.' });
  }

  if (!hasRefreshToken(refreshToken)) {
    return res.status(403).json({ error: 'Refresh token has been revoked.' });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const accessToken = generateAccessToken(decoded);
    return res.json({ accessToken });
  } catch {
    revokeRefreshToken(refreshToken);
    return res.status(403).json({ error: 'Refresh token is invalid or expired.' });
  }
});

router.post('/logout', (req, res) => {
  const refreshToken = req.cookies[REFRESH_COOKIE];

  if (refreshToken) {
    revokeRefreshToken(refreshToken);
  }

  res.clearCookie(REFRESH_COOKIE, getCookieOptions());
  return res.sendStatus(204);
});

module.exports = router;
