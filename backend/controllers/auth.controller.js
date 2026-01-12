const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = (req, res) => {
  const { nombre, email, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  // Agregamos "cliente" por defecto para que no quede vacío en la BD
  const sql = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, "cliente")';

  db.query(sql, [nombre, email, hash], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Usuario registrado correctamente' });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    'SELECT * FROM usuarios WHERE email = ?',
    [email],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.length === 0)
        return res.status(401).json({ message: 'Usuario no encontrado' });

      const valid = bcrypt.compareSync(password, result[0].password);
      if (!valid)
        return res.status(401).json({ message: 'Contraseña incorrecta' });

      const token = jwt.sign(
        { id: result[0].id, rol: result[0].rol }, 
        'secreto123',
        { expiresIn: '1h' }
      );

      // --- CAMBIO CLAVE: Enviamos el rol al frontend ---
      res.json({ 
        token, 
        rol: result[0].rol 
      });
    }
  );
};