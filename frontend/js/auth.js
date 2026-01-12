const API = 'http://localhost:3000/api';

function login() {
  const emailInput = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailInput, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.token) {
      // Guardamos los datos reales del servidor
      localStorage.setItem('token', data.token);
      localStorage.setItem('rol', data.rol);
      
      // REDIRECCIÓN POR ROL (No por correo)
      if (data.rol === 'admin') {
          window.location.href = 'admin.html';
      } else {
          window.location.href = 'mis-rutinas.html';
      }
    } else {
      alert(data.message || 'Credenciales incorrectas');
    }
  })
  .catch(err => alert('Error: El servidor no responde'));
}

function register() {
  const nombre = document.getElementById('nombre').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password })
  })
  .then(() => {
    alert('Registro exitoso');
    window.location.href = 'login.html';
  });
}