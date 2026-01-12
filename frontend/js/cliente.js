const API = 'http://localhost:3000/api';
const token = localStorage.getItem('token');

// TU CATÁLOGO ORIGINAL RESTAURADO
const catalogoExtras = [
    { id: 301, nombre: 'Running: Velocidad', img: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=500', desc: 'Intervalos: 1 min carrera rápida x 1 min trote. (15 min)' },
    { id: 302, nombre: 'Salto de Cuerda', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500', desc: 'Coordinación y quema calórica: 5 series de 2 minutos.' },
    { id: 303, nombre: 'Ciclismo Intenso', img: 'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?w=500', desc: 'Resistencia: Mantener ritmo constante en bicicleta estática.' },
    { id: 304, nombre: 'Burpees Explosivos', img: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=500', desc: 'Cardio total: 4 series de 12 repeticiones rápidas.' },
    { id: 305, nombre: 'Subida de Escalones', img: 'https://images.unsplash.com/photo-1598136490941-30d885318abd?w=500', desc: 'Potencia de piernas: 10 minutos subiendo escalones rítmicamente.' },
    { id: 307, nombre: 'Mountain Climbers', img: 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?w=500', desc: 'Core y Cardio: Mantener el movimiento por 45 segundos.' },
    { id: 308, nombre: 'Boxeo: Sombra', img: 'https://images.unsplash.com/photo-1509563268479-0f004cf3f58b?w=500', desc: 'Agilidad: Lanzar golpes al aire con movimiento de pies.' },
    { id: 309, nombre: 'Jumping Jacks', img: 'https://images.pexels.com/photos/3775164/pexels-photo-3775164.jpeg?auto=compress&cs=tinysrgb&w=500', desc: 'Calentamiento dinámico: 3 series de 50 repeticiones.'}
];

document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'login.html';
        return;
    }
    cargarRutinasOficiales();
    renderizarCatalogo();
    actualizarMisExtras();
});

// Función para cargar las rutinas oficiales (Admin) con soporte multi-imagen y zoom
async function cargarRutinasOficiales() {
    try {
        const res = await fetch(`${API}/rutinas`, { 
            headers: { 'Authorization': token } 
        });
        const data = await res.json();
        const cont = document.getElementById('contenedorRutinas');

        if (!res.ok || data.length === 0) {
            cont.innerHTML = '<p style="text-align:center; color:var(--secondary-text);">No tienes rutinas asignadas para hoy.</p>';
            return;
        }

        cont.innerHTML = data.map(r => {
            const partes = r.descripcion_ejercicios.split('|IMG|');
            const texto = partes[0];
            const urlsString = partes[1] || "";
            
            const listaImagenes = urlsString.split(',')
                                            .map(url => url.trim())
                                            .filter(url => url !== "");

            return `
                <div class="card-rutina">
                    <h3>${r.dia_semana}: ${r.nombre_rutina}</h3>
                    <p style="white-space: pre-line;">${texto}</p>
                    
                    <div class="galeria-rutina" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 15px;">
                        ${listaImagenes.map(url => `
                            <img src="${url}" 
                                 class="img-guia" 
                                 onclick="verImagenGrande('${url}')" 
                                 style="cursor:zoom-in;">
                        `).join('')}
                    </div>
                </div>`;
        }).join('');
    } catch (err) {
        console.error("Error cargando rutinas:", err);
    }
}

// Renderiza el catálogo con tus fotos originales y función de zoom
function renderizarCatalogo() {
    const cont = document.getElementById('catalogoExtras');
    if (!cont) return;
    cont.innerHTML = catalogoExtras.map(ex => `
        <div class="card-extra">
            <img src="${ex.img}" alt="${ex.nombre}" onclick="verImagenGrande('${ex.img}')" style="cursor:zoom-in;">
            <h4>${ex.nombre}</h4>
            <p>${ex.desc}</p>
            <button onclick="agregarExtra(${ex.id})" class="btn-main" style="padding:8px; font-size:0.8rem; margin-top:10px;">+ Agregar a hoy</button>
        </div>
    `).join('');
}

// ... (Las funciones agregarExtra, actualizarMisExtras y quitarExtra se mantienen igual que tu código original)

function agregarExtra(id) {
    let seleccionados = JSON.parse(localStorage.getItem('misExtras')) || [];
    if (!seleccionados.includes(id)) {
        seleccionados.push(id);
        localStorage.setItem('misExtras', JSON.stringify(seleccionados));
        actualizarMisExtras();
    }
}

function actualizarMisExtras() {
    const cont = document.getElementById('misExtrasSeleccionados');
    if (!cont) return;
    const seleccionadosIds = JSON.parse(localStorage.getItem('misExtras')) || [];
    const filtrados = catalogoExtras.filter(ex => seleccionadosIds.includes(ex.id));
    
    if (filtrados.length === 0) {
        cont.innerHTML = '<p style="color:var(--secondary-text); text-align:center;">Selecciona ejercicios de cardio abajo para tu rutina de hoy.</p>';
        return;
    }

    cont.innerHTML = filtrados.map(ex => `
        <div class="card-rutina" style="border-left-color: var(--info); display:flex; justify-content:space-between; align-items:center; padding: 15px;">
            <div>
                <strong style="color:var(--info); font-size:1.1rem;">${ex.nombre}</strong>
                <p style="margin:0; font-size:0.85rem; color:var(--secondary-text);">${ex.desc}</p>
            </div>
            <button onclick="quitarExtra(${ex.id})" style="background:none; border:none; color:var(--error); cursor:pointer; font-size:1.2rem;">✖</button>
        </div>
    `).join('');
}

function quitarExtra(id) {
    let seleccionados = JSON.parse(localStorage.getItem('misExtras')) || [];
    seleccionados = seleccionados.filter(item => item !== id);
    localStorage.setItem('misExtras', JSON.stringify(seleccionados));
    actualizarMisExtras();
}