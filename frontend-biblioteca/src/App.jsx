import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Usuarios from './components/Usuarios';
import Libros from './components/Libros';
import Prestamos from './components/Prestamos';
import Multas from './components/Multas';
import { Footer } from "./components/Footer";

// COMPONENTE LOCAL DE INICIO: Una vista de bienvenida limpia y estética usando Bootstrap
function Inicio() {
  const rol = localStorage.getItem('rol_biblioteca') || 'EXTERNO';
  return (
    <div className="card shadow-sm border-0 p-5 bg-white rounded-3">
      <div className="row align-items-center">
        <div className="col-md-8">
          <h1 className="display-5 fw-bold text-dark">¡Te damos la bienvenida al Sistema!</h1>
          <p className="lead text-muted mt-3">
            Gestiona tus lecturas, consulta la disponibilidad de títulos en tiempo real y revisa el estado de tus préstamos vigentes de manera ágil.
          </p>
          <div className="mt-4">
            <span className="badge bg-info text-dark px-3 py-2 fs-6 fw-semibold">
              Rol Activo: {rol}
            </span>
          </div>
        </div>
        <div className="col-md-4 text-center d-none d-md-block">
          <span style={{ fontSize: "7rem" }}>📖</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState('inicio'); 

  // Al cargar el sitio, verifica si ya hay un token guardado
  useEffect(() => {
    const token = localStorage.getItem('token_biblioteca');
    if (token) {
      setIsAuthenticated(true);
      definirPestanaInicial();
    }
  }, []);

  // Todos los roles aterrizan en 'inicio' de manera equitativa
  const definirPestanaInicial = () => {
    setCurrentTab('inicio'); 
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    definirPestanaInicial(); 
  };

  const handleLogout = () => {
    localStorage.removeItem('token_biblioteca');
    localStorage.removeItem('rol_biblioteca'); 
    setIsAuthenticated(false);
    setCurrentTab('inicio'); 
  };

  const renderContent = () => {
    const rol = localStorage.getItem('rol_biblioteca') || 'EXTERNO';

    switch (currentTab) {
      case 'inicio':
        return <Inicio />;

      case 'usuarios': 
        // Si un estudiante/profesor intenta inyectar el tab por consola, los rebota al Inicio
        return rol === 'ADMIN' ? <Usuarios /> : <Inicio />;
      
      case 'libros': 
        return <Libros />;
      
      case 'prestamos': 
        return  <Prestamos />;
      
      case 'multas': 
        return <Multas />;
      
      default: 
        return <Inicio />;
    }
  };

  // Guardián de Autenticación
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-light min-vh-100">
      <Navbar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onLogout={handleLogout} 
      />
      <div className="container pb-5">
        {renderContent()}
      </div>
      <Footer/>
    </div>
  );
}