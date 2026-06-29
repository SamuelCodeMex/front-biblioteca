import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export default function Prestamos() {
  const [prestamos, setPrestamos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [libros, setLibros] = useState([]);
  
  // 1. CONTROL DE ROL: Identificamos si es ADMIN o un usuario convencional
  const userRole = localStorage.getItem('rol_biblioteca') || 'EXTERNO';
  const isAdmin = userRole === 'ADMIN';

  // ESTADOS PARA LA PAGINACIÓN
  const [paginaActual, setPaginaActual] = useState(1);
  const prestamosPorPagina = 7; // Exactamente 7 préstamos por página

  // Estado del formulario (Mapea fechas e IDs de selección)
  const [form, setForm] = useState({ 
    usuarioId: '', 
    libroId: '', 
    comentarios: '',
    fechaInicio: '',
    fechaDevolucion: ''
  });

  // 2. CARGA INTELIGENTE DE DATOS AL INICIAR
  useEffect(() => {
    async function init() {
      try {
        // El ADMIN necesita cargar catálogos adicionales para el formulario; el estudiante no.
        if (isAdmin) {
          const [listaPrestamos, listaUsuarios, listaLibros] = await Promise.all([
            apiService.getPrestamos(),
            apiService.getUsuarios(),
            apiService.getLibros()
          ]);

          setPrestamos(listaPrestamos || []);
          setUsuarios(listaUsuarios || []);
          setLibros(listaLibros || []);
        } else {
          // Si NO es Admin, solo consume su propio endpoint seguro
          const misPrestamos = await apiService.getMisPrestamos();
          setPrestamos(misPrestamos || []);
        }
      } catch (err) { 
        console.error("Error al inicializar el componente de préstamos:", err); 
      }
    }
    init();
  }, [isAdmin]);

  // LÓGICA DE PROCESAMIENTO MATEMÁTICO PARA LA PAGINACIÓN
  const indexOfLastPrestamo = paginaActual * prestamosPorPagina;
  const indexOfFirstPrestamo = indexOfLastPrestamo - prestamosPorPagina;
  // Subarreglo segmentado con los 7 registros de la página activa
  const prestamosPaginados = prestamos.slice(indexOfFirstPrestamo, indexOfLastPrestamo);

  // Calcular el total de páginas necesarias
  const totalPaginas = Math.ceil(prestamos.length / prestamosPorPagina);
  const numeroPaginas = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numeroPaginas.push(i);
  }

  // Función secundaria para refrescar la tabla de préstamos tras registrar uno nuevo
  const refrescarTabla = async () => {
    try {
      const data = isAdmin 
        ? await apiService.getPrestamos() 
        : await apiService.getMisPrestamos();
      setPrestamos(data || []);
    } catch (err) {
      console.error("Error al refrescar la tabla:", err);
    }
  };

  // 3. PROCESAMIENTO DEL FORMULARIO (EXCLUSIVO ADMIN)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      usuario: { id: parseInt(form.usuarioId, 10) },
      libro: { id: parseInt(form.libroId, 10) },
      comentarios: form.comentarios,
      fechaInicio: form.fechaInicio,        
      fechaDevolucion: form.fechaDevolucion
    };
    
    try {
      await apiService.createPrestamo(payload);
      
      // Limpieza de campos del formulario
      setForm({ usuarioId: '', libroId: '', comentarios: '', fechaInicio: '', fechaDevolucion: '' });
      
      // Actualización en tiempo real
      await refrescarTabla();
      
      // Volver automáticamente a la página 1 para ver el nuevo registro arriba
      setPaginaActual(1);
    } catch (err) { 
      alert("Error al emitir préstamo: " + err.message); 
    }
  };

  return (
    <div className="row g-4">
      {/* 4. SECCIÓN IZQUIERDA: Formulario de emisión (Solo visible para ADMIN) */}
      {isAdmin && (
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5 className="card-title fw-bold text-warning mb-3">Generar Préstamo</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small">Usuario</label>
                  <select className="form-select form-select-sm" value={form.usuarioId} onChange={e => setForm({...form, usuarioId: e.target.value})} required>
                    <option value="">Selecciona un usuario...</option>
                    {usuarios.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.primerApellido || ''}</option>)}
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small">Libro</label>
                  <select className="form-select form-select-sm" value={form.libroId} onChange={e => setForm({...form, libroId: e.target.value})} required>
                    <option value="">Selecciona un libro...</option>
                    {libros.map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}
                  </select>
                </div>

                <div className="mb-2">
                  <label className="form-label small">Fecha de Inicio</label>
                  <input 
                    type="date" 
                    className="form-control form-control-sm" 
                    value={form.fechaInicio} 
                    onChange={e => setForm({...form, fechaInicio: e.target.value})} 
                    required 
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label small">Fecha de Devolución</label>
                  <input 
                    type="date" 
                    className="form-control form-control-sm" 
                    value={form.fechaDevolucion} 
                    onChange={e => setForm({...form, fechaDevolucion: e.target.value})} 
                    required 
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small">Comentarios</label>
                  <textarea className="form-control form-control-sm" rows="2" value={form.comentarios} onChange={e => setForm({...form, comentarios: e.target.value})}></textarea>
                </div>
                <button type="submit" className="btn btn-warning btn-sm w-100 fw-bold">Emitir Préstamo</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. SECCIÓN DERECHA / PRINCIPAL: Historial con ancho adaptativo (col-md-8 o col-md-12) */}
      <div className={isAdmin ? "col-md-8" : "col-md-12"}>
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title fw-bold mb-3">
              {isAdmin ? "Historial General de Préstamos" : "Mis Préstamos Activos"}
            </h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID Préstamo</th>
                    <th>ID Usuario</th>
                    {isAdmin && <th>Usuario</th>} 
                    <th>Libro</th>
                    <th>F. Inicio</th>
                    <th>F. Devolución</th>
                    <th>Comentarios</th>
                  </tr>
                </thead>
                <tbody>
                  {prestamosPaginados.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 6 : 5} className="text-center text-muted py-3">
                        {isAdmin 
                          ? "No hay registros de préstamos en el sistema." 
                          : "No tienes ningún préstamo registrado a tu nombre."}
                      </td>
                    </tr>
                  ) : (
                    /* Renderizamos el subarreglo calculado de 7 elementos */
                    prestamosPaginados.map(p => (
                      <tr key={p.id}>
                        <td><strong>#{p.id}</strong></td>
                        <td><strong>{p.usuarioId}</strong></td>
                        {isAdmin && <td>{p.usuarioNombre || 'Usuario Desconocido'}</td>}
                        <td><span className="fw-bold text-primary">{p.libroTitulo}</span></td>
                        <td>{p.fechaInicio || '-'}</td>
                        <td>
                          <span className="badge bg-warning text-dark px-2 py-1">
                            {p.fechaDevolucion || '-'}
                          </span>
                        </td>
                        <td className="small text-muted">{p.comentarios || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* BARRA DE CONTROL DE PAGINACIÓN NATIVA DE BOOTSTRAP */}
            {totalPaginas > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-3">
                <div className="small text-muted">
                  Mostrando del <strong>{indexOfFirstPrestamo + 1}</strong> al{' '}
                  <strong>{Math.min(indexOfLastPrestamo, prestamos.length)}</strong> de{' '}
                  <strong>{prestamos.length}</strong> préstamos.
                </div>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    {/* Botón Anterior */}
                    <li className={`page-item ${paginaActual === 1 ? 'disabled' : ''}`}>
                      <button type="button" className="page-link" onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}>
                        Anterior
                      </button>
                    </li>
                    
                    {/* Lista Dinámica de Números */}
                    {numeroPaginas.map(num => (
                      <li key={num} className={`page-item ${paginaActual === num ? 'active' : ''}`}>
                        <button type="button" className="page-link" onClick={() => setPaginaActual(num)}>
                          {num}
                        </button>
                      </li>
                    ))}

                    {/* Botón Siguiente */}
                    <li className={`page-item ${paginaActual === totalPaginas ? 'disabled' : ''}`}>
                      <button type="button" className="page-link" onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))}>
                        Siguiente
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}