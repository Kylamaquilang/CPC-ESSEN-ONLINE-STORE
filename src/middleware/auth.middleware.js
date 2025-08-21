const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  const bearer = req.headers['authorization'];
  const token = bearer?.startsWith('Bearer ') ? bearer.split(' ')[1] : null;
  if (!token) return res.status(403).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, student_id, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

exports.isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admins only' });
  }
  next();
};
