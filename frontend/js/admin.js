const API = 'http://localhost:3000/api';
const token = localStorage.getItem('token');

// Al cargar la página, verificamos sesión y cargamos datos
document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'login.html';
        return;
    }
    cargarClientes();
    cargarRutinasGestion();
});

// 1. CARGA DE CLIENTES (Dropdown del formulario)
async function cargarClientes() {
    try {
        const res = await fetch(`${API}/rutinas/clientes`, { 
            headers: { 'Authorization': token } 
        });

        if (res.status === 401) return manejarSesionExpirada();

        const clientes = await res.json();
        const select = document.getElementById('selectCliente');
        if (!select) return;

        select.innerHTML = '<option value="">-- Seleccionar Cliente --</option>';
        clientes.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
        });
    } catch (err) { 
        console.error("Error cargando clientes:", err); 
    }
}

// 2. CARGA DE RUTINAS (Lista de Gestión)
async function cargarRutinasGestion() {
    const contenedor = document.getElementById('listaGestion');
    if (!contenedor) return;

    try {
        const res = await fetch(`${API}/rutinas/admin`, { 
            headers: { 'Authorization': token } 
        });

        if (res.status === 401) return manejarSesionExpirada();
        if (!res.ok) throw new Error(`Error ${res.status}`);

        const rutinas = await res.json();

        if (!rutinas || rutinas.length === 0) {
            contenedor.innerHTML = '<p style="text-align:center; color:#94a3b8; padding:20px;">No hay rutinas asignadas.</p>';
            return;
        }

        contenedor.innerHTML = rutinas.map(r => {
            // Convertimos el objeto a Base64 para que el botón Editar no falle con caracteres especiales
            const rData = btoa(unescape(encodeURIComponent(JSON.stringify(r))));
            
            return `
            <div class="routine-item" style="display: flex; justify-content: space-between; align-items: center; background: #1e293b; padding: 15px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #475569;">
                <div class="routine-info">
                    <strong style="color: #38bdf8; font-size: 1.1rem;">${r.nombre_cliente || 'Usuario'}</strong><br>
                    <span style="color: #f8fafc;">${r.nombre_rutina}</span> 
                    <small style="color: #94a3b8;">(${r.dia_semana})</small>
                </div>
                <div class="routine-actions" style="display: flex; gap: 8px;">
                    <button onclick="prepararEdicion('${rData}')" class="btn-edit-small" style="background:#f59e0b; color:white; border:none; padding:8px 12px; border-radius:6px; cursor:pointer;">Editar</button>
                    <button onclick="eliminarRutina(${r.id})" class="btn-delete-small" style="background:#ef4444; color:white; border:none; padding:8px 12px; border-radius:6px; cursor:pointer;">Borrar</button>
                </div>
            </div>
        `}).join('');
    } catch (err) { 
        console.error("Error al cargar lista:", err);
        contenedor.innerHTML = `<p style="color:#ef4444; text-align:center; padding:20px;">⚠️ No se pudo conectar con el servidor.</p>`;
    }
}

// 3. GUARDAR O ACTUALIZAR (Función principal del botón)
async function guardarRutina() {
    const id = document.getElementById('editId').value;
    const cliente_id = document.getElementById('selectCliente').value;
    const nombre_rutina = document.getElementById('nombreRutina').value;
    const dia_semana = document.getElementById('diaSemana').value;
    const descripcion_ejercicios = document.getElementById('descripcion').value;
    const imagenes = document.getElementById('urlImagen').value.trim(); // Se envía como campo separado

    if (!cliente_id || !nombre_rutina || !descripcion_ejercicios) {
        alert("Por favor, completa los campos obligatorios.");
        return;
    }

    // Objeto limpio para el Backend
    const rutinaData = { 
        cliente_id, 
        nombre_rutina, 
        dia_semana, 
        descripcion_ejercicios, 
        imagenes 
    };

    try {
        const metodo = id ? 'PUT' : 'POST';
        const endpoint = id ? `${API}/rutinas/${id}` : `${API}/rutinas`;

        const res = await fetch(endpoint, {
            method: metodo,
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': token 
            },
            body: JSON.stringify(rutinaData)
        });

        const data = await res.json();

        if (res.ok) {
            alert(id ? "✅ Cambios guardados correctamente" : "✅ Nueva rutina asignada");
            cancelarEdicion();
            cargarRutinasGestion();
            // Regresamos a la pestaña de la lista
            if(window.showTab) showTab('tab-gestion', document.querySelector('[onclick*="tab-gestion"]'));
        } else {
            alert("Error del servidor: " + (data.message || "No se pudo procesar"));
        }
    } catch (err) {
        // Aquí es donde atrapamos el error de tus capturas
        console.error("Error de conexión:", err);
        alert("Fallo de conexión: Asegúrate de que el servidor Node.js esté corriendo.");
    }
}

// 4. PREPARAR EDICIÓN (Carga datos al formulario)
function prepararEdicion(rDataBase64) {
    try {
        const rutina = JSON.parse(decodeURIComponent(escape(atob(rDataBase64))));
        
        if(window.showTab) showTab('tab-crear', document.querySelector('[onclick*="tab-crear"]'));

        document.getElementById('editId').value = rutina.id;
        document.getElementById('selectCliente').value = rutina.cliente_id;
        document.getElementById('nombreRutina').value = rutina.nombre_rutina;
        document.getElementById('diaSemana').value = rutina.dia_semana;
        document.getElementById('descripcion').value = rutina.descripcion_ejercicios;
        document.getElementById('urlImagen').value = rutina.imagenes || '';

        document.getElementById('formTitle').innerText = "📝 Editando Rutina";
        document.getElementById('btnGuardar').innerText = "Actualizar Cambios";
        document.getElementById('btnCancelar').style.display = "block";
    } catch (e) {
        console.error("Error al decodificar datos de edición:", e);
    }
}

// Limpia el formulario
function cancelarEdicion() {
    document.getElementById('editId').value = "";
    document.getElementById('selectCliente').value = "";
    document.getElementById('nombreRutina').value = "";
    document.getElementById('descripcion').value = "";
    document.getElementById('urlImagen').value = "";
    document.getElementById('formTitle').innerText = "Asignar Nueva Rutina";
    document.getElementById('btnGuardar').innerText = "Guardar Rutina";
    document.getElementById('btnCancelar').style.display = "none";
}

async function eliminarRutina(id) {
    if (!confirm('¿Deseas eliminar permanentemente esta rutina?')) return;
    try {
        const res = await fetch(`${API}/rutinas/${id}`, { 
            method: 'DELETE', 
            headers: { 'Authorization': token } 
        });
        if (res.ok) cargarRutinasGestion();
    } catch (err) {
        console.error("Error al eliminar:", err);
    }
}

function manejarSesionExpirada() {
    alert("Tu sesión ha expirado. Por seguridad, ingresa de nuevo.");
    localStorage.clear();
    window.location.href = 'login.html';
}