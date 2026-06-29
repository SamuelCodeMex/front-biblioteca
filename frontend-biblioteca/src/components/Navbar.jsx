import React, { useState } from 'react';

export default function Navbar({ currentTab, setCurrentTab, onLogout }) {
  // Controla si el menú hamburguesa está abierto o cerrado
  const [isOpen, setIsOpen] = useState(false);

  // 1. Obtenemos el rol del usuario desde el localStorage
  const userRol = localStorage.getItem('rol_biblioteca') || 'EXTERNO'; 

  // 2. Pestañas permitidas para todos los roles
  const tabs = [
    { id: 'inicio', name: '🏠 Inicio', roles: ['ADMIN', 'ESTUDIANTE', 'PROFESOR', 'EXTERNO'] },
    { id: 'usuarios', name: 'Usuarios y Roles', roles: ['ADMIN'] },
    { id: 'libros', name: 'Libros', roles: ['ADMIN', 'ESTUDIANTE', 'PROFESOR'] },
    { id: 'prestamos', name: 'Préstamos', roles: ['ADMIN', 'ESTUDIANTE', 'PROFESOR'] },
    { id: 'multas', name: 'Multas', roles: ['ADMIN', 'ESTUDIANTE', 'PROFESOR'] }
  ];

  // 3. Filtramos la lista según el rol actual (Mantiene tus permisos intactos)
  const visibleTabs = tabs.filter(tab => tab.roles.includes(userRol));

  // Función para alternar el menú
  const toggleMenu = () => setIsOpen(!isOpen);

  // Función para cambiar de pestaña y cerrar el menú móvil al mismo tiempo
  const handleTabClick = (tabId) => {
    setCurrentTab(tabId);
    setIsOpen(false); // Cierra el menú al seleccionar una pestaña
  };

  // 4. Manejador del cierre de sesión
  const handleLocalLogout = () => {
    localStorage.removeItem('token_biblioteca');
    localStorage.removeItem('rol_biblioteca');
    setIsOpen(false);
    if (onLogout) {
      onLogout(); 
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow mb-4">
      <div className="container-fluid">
        <span className="navbar-brand fw-bold text-info">📚 Biblioteca Digital</span>
        
        {/* MODIFICADO: Botón hamburguesa ahora usa onClick controlado por React */}
        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Clases dinámicas de Bootstrap para mostrar/ocultar según el estado 'isOpen' */}
        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`} id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            
            {/* Renderizado dinámico de las pestañas filtradas por ROL */}
            {visibleTabs.map((tab) => (
              <li className="nav-item w-100 text-center text-lg-start" key={tab.id}>
                <button
                  className={`nav-link btn border-0 px-3 w-100 text-lg-start ${currentTab === tab.id ? 'active text-info fw-bold' : ''}`}
                  onClick={() => handleTabClick(tab.id)}
                >
                  {tab.name}
                </button>
              </li>
            ))}
            
            {/* Botón de Salida */}
            <li className="nav-item ms-lg-3 mt-2 mt-lg-0 w-100 text-center">
              <button className="btn btn-outline-danger btn-sm px-3 fw-bold w-100 w-lg-auto" onClick={handleLocalLogout}>
                🚪 Salir
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}