const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/rutinas', require('./routes/rutinas.routes'));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor Gym activo en http://localhost:${PORT}`);
});