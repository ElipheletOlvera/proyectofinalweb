const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) return res.status(403).json({ message: 'Acceso denegado' });

  jwt.verify(token, 'secreto123', (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Token inválido' });

    req.userId = decoded.id; // Extrae el ID del token generado por tu login
    next();
  });
};