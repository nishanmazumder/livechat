const { verifyAccessToken } = require('../auth/tokenService');

function authenticateToken(req, res, next) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: 'Access token is required.' });
  }

  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return res.status(403).json({ error: 'Access token is invalid or expired.' });
  }
}

module.exports = authenticateToken;
