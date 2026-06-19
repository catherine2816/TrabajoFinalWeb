const jwt = require('jsonwebtoken');
const config = require('../config/config');

const login = (req, res) => {
  const { username, password } = req.body;

  // Validate request
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  // Check hardcoded credentials as requested (admin / admin123)
  if (username === 'admin' && password === 'admin123') {
    const token = jwt.sign({ username }, config.JWT_SECRET, { expiresIn: '4h' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // In production should be true
      maxAge: 4 * 60 * 60 * 1000 // 4 hours
    });

    return res.json({ success: true, message: 'Autenticación exitosa' });
  }

  return res.status(401).json({ error: 'Credenciales inválidas' });
};

const logout = (req, res) => {
  res.clearCookie('token');
  return res.json({ success: true, message: 'Sesión cerrada' });
};

const checkAuth = (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    return res.json({ authenticated: false });
  }

  jwt.verify(token, config.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.json({ authenticated: false });
    }
    return res.json({ authenticated: true, username: decoded.username });
  });
};

module.exports = {
  login,
  logout,
  checkAuth
};
