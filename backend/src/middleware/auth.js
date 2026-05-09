const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'luancheng_sports_jwt_secret_2024';

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: '未登录，请先登录' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: '登录已过期，请重新登录' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: '权限不足' });
  }
  next();
}

module.exports = { authMiddleware, adminOnly, JWT_SECRET };
