import React, { useState } from 'react';
import { apiService, extraerTodosLosRoles } from '../services/api'; // 👈 Importamos la nueva función helper
import { Footer } from "./Footer";

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('admin@biblioteca.com'); 
  const [password, setPassword] = useState('Pruebas123$_ZA');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  //Para controlar la visibilidad de la contraseña
  const [mostrarPassword, setMostrarPassword] = useState(false);

  //Para el flujo de selección de rol
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [mostrarSelector, setMostrarSelector] = useState(false);
  const [tokenTemporal, setTokenTemporal] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const token = await apiService.login(email, password);
      
      // 1. Analizamos cuántos roles tiene este token realmente
      const listaRoles = extraerTodosLosRoles(token);

      if (listaRoles.length > 1) {
        // CASO MULTI-ROL: Frenamos el inicio automático y mostramos el selector
        setTokenTemporal(token);
        setRolesDisponibles(listaRoles);
        setMostrarSelector(true);
        setLoading(false);
      } else {
        // CASO ROL ÚNICO: Flujo antiguo directo
        localStorage.setItem('token_biblioteca', token);
        // El apiService ya guardó el rol único por defecto en su proceso interno
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
      setLoading(false);
    }
  };

  // MANEJADOR: Cuando el usuario elige uno de sus múltiples roles
  const handleSeleccionarRol = (rolElegido) => {
    localStorage.setItem('token_biblioteca', tokenTemporal);
    localStorage.setItem('rol_biblioteca', rolElegido); // Sobrescribimos con el rol seleccionado por el usuario
    onLoginSuccess(); // Da paso a la App.jsx
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow border-0" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="card-body p-4 p-sm-5">
          
          {/* Vista 1: Selector de Roles (Se activa solo si hay más de uno) */}
          {mostrarSelector ? (
            <div>
              <h3 className="card-title text-center fw-bold text-info mb-2">🔑 Selecciona un Rol</h3>
              <p className="text-muted text-center small mb-4">
                Detectamos múltiples perfiles asignados a tu cuenta. ¿Con cuál deseas ingresar hoy?
              </p>

              <div className="d-grid gap-3">
                {rolesDisponibles.map((rol) => (
                  <button
                    key={rol}
                    type="button"
                    className="btn btn-outline-dark py-2 fw-semibold text-start d-flex justify-content-between align-items-center"
                    onClick={() => handleSeleccionarRol(rol)}
                  >
                    <span>💼 {rol}</span>
                    <i className="bi bi-arrow-right-short">→</i>
                  </button>
                ))}
              </div>

              <button 
                className="btn btn-link btn-sm w-100 text-muted mt-4 text-decoration-none"
                onClick={() => { setMostrarSelector(false); setPassword(''); }}
              >
                ← Volver al Login
              </button>
            </div>
          ) : (
            
            /* Vista 2: Formulario de Login tradicional */
            <div>
              <h3 className="card-title text-center fw-bold text-dark mb-2">📚 Biblioteca</h3>
              <p className="text-muted text-center small mb-4">Ingresa los datos</p>
              
              {error && <div className="alert alert-danger small py-2">{error}</div>}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Correo Electrónico</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required 
                  />
                </div>
                
                {/* Contenedor con input-group de Bootstrap para acoplar el ojo */}
                <div className="mb-4">
                  <label className="form-label small fw-semibold">Contraseña</label>
                  <div className="input-group">
                    <input 
                      type={mostrarPassword ? 'text' : 'password'} // 👈 Cambia dinámicamente entre text y password
                      className="form-control" 
                      value={password} 
                      onChange={e => setPassword(e.target.value)} 
                      required 
                    />
                    <button 
                      className="btn btn-outline-secondary" 
                      type="button"
                      style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                      onClick={() => setMostrarPassword(!mostrarPassword)} // 👈 Invierte el estado al hacer clic
                    >
                      {mostrarPassword ? '👁️':'👁️‍🗨️' }
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary w-100 fw-bold" 
                  disabled={loading}
                >
                  {loading ? 'Validando token...' : 'Iniciar Sesión'}
                </button>
              </form>
            </div>
          )}

        </div>
        <Footer/>
      </div>
      
    </div>
    
  );
}