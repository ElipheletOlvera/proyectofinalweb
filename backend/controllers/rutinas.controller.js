const db = require('../db');

// 1. OBTENER TODAS LAS RUTINAS (Panel Admin)
exports.getAll = (req, res) => {
    // Incluimos explícitamente r.imagenes en el SELECT
    const sql = `
        SELECT r.id, r.nombre_rutina, r.dia_semana, r.descripcion_ejercicios, r.imagenes, u.nombre as nombre_cliente 
        FROM rutinas r 
        LEFT JOIN usuarios u ON r.cliente_id = u.id 
        ORDER BY r.id DESC`;

    db.query(sql, (err, rows) => {
        if (err) {
            console.error("Error al obtener rutinas:", err.message);
            return res.status(500).json({ message: 'Error interno al cargar la lista.' });
        }
        res.json(rows || []); 
    });
};

// 2. CREAR RUTINA (Con soporte para URL de imagen limpia)
exports.create = (req, res) => {
    const { nombre_rutina, dia_semana, descripcion_ejercicios, cliente_id, imagenes } = req.body;
    const admin_id = req.userId;

    if (!admin_id) {
        return res.status(401).json({ message: 'Sesión inválida.' });
    }

    // El SQL debe insertar la URL de la imagen en su columna propia
    const sql = `INSERT INTO rutinas 
                 (nombre_rutina, dia_semana, descripcion_ejercicios, cliente_id, imagenes, admin_id) 
                 VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [
        nombre_rutina, 
        dia_semana, 
        descripcion_ejercicios, 
        cliente_id, 
        imagenes || null, // Guardamos la URL de la imagen aquí
        admin_id 
    ], (err, result) => {
        if (err) {
            console.error("Error SQL al insertar:", err.message);
            return res.status(500).json({ message: 'Error al guardar: ' + err.message });
        }
        res.status(201).json({ message: 'Rutina e imagen guardadas' });
    });
};

// 3. ACTUALIZAR RUTINA
exports.update = (req, res) => {
    const { id } = req.params;
    const { nombre_rutina, dia_semana, descripcion_ejercicios, cliente_id, imagenes } = req.body;
    const admin_id = req.userId;

    const sql = `UPDATE rutinas 
                 SET nombre_rutina=?, dia_semana=?, descripcion_ejercicios=?, cliente_id=?, imagenes=?, admin_id=? 
                 WHERE id=?`;

    db.query(sql, [nombre_rutina, dia_semana, descripcion_ejercicios, cliente_id, imagenes || null, admin_id, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar:", err.message);
            return res.status(500).json({ message: 'Error al actualizar base de datos.' });
        }
        res.json({ message: 'Actualizado correctamente' });
    });
};

// 4. OBTENER LISTA DE CLIENTES
exports.getClientes = (req, res) => {
    db.query("SELECT id, nombre FROM usuarios WHERE rol = 'cliente' ORDER BY nombre ASC", (err, rows) => {
        if (err) return res.status(500).json({ message: 'Error al obtener clientes.' });
        res.json(rows || []);
    });
};

// 5. ELIMINAR RUTINA
exports.delete = (req, res) => {
    db.query('DELETE FROM rutinas WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: 'Error al eliminar.' });
        res.json({ message: 'Eliminado correctamente' });
    });
};

// 6. OBTENER MIS RUTINAS (Para la APP del Cliente)
exports.getMisRutinas = (req, res) => {
    // Es vital que el cliente también reciba la columna imagenes
    db.query('SELECT id, nombre_rutina, dia_semana, descripcion_ejercicios, imagenes FROM rutinas WHERE cliente_id = ? ORDER BY id DESC', [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Error al cargar tus rutinas.' });
        res.json(rows || []);
    });
};