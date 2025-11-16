const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const header = req.header('Authorization') || '';
  const token = header.replace('Bearer ', '').trim();
  if (!token) return res.status(401).json({ success:false, message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ success:false, message: 'Invalid token' });
  }
}

module.exports = authMiddleware;
