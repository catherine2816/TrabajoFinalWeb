const jwt = require('jsonwebtoken');
const config = require('../config/config');

const authenticateToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado. Por favor inicie sesión.' });
  }

  jwt.verify(token, config.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Sesión expirada o inválida. Por favor, vuelva a iniciar sesión.' });
    }
    req.user = decoded;
    next();
  });
};

module.exports = {
  authenticateToken
};
