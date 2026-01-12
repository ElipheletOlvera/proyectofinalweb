const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/rutinas.controller');
const auth = require('../middlewares/auth.middleware');

router.get('/admin', auth, ctrl.getAll); 
router.get('/clientes', auth, ctrl.getClientes); 
router.get('/', auth, ctrl.getMisRutinas);

router.post('/', auth, ctrl.create);
router.put('/:id', auth, ctrl.update); // ESTA ACTIVA EL BOTÓN ACTUALIZAR
router.delete('/:id', auth, ctrl.delete);

module.exports = router;