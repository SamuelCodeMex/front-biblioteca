import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export default function Libros() {
  const [libros, setLibros] = useState([]);
  
  const userRole = localStorage.getItem('rol_biblioteca') || 'EXTERNO';
  const isAdmin = userRole === 'ADMIN';

  const [paginaActual, setPaginaActual] = useState(1);
  const librosPorPagina = 7; 

  // Estado inicializado con todos los campos del modelo
  const [newLibro, setNewLibro] = useState({
    foto: '',
    titulo: '',
    autor: '',
    editorial: '',
    anio: '',
    adquisicion: '',
    descripcion: ''
  });

  useEffect(() => { cargarLibros(); }, []);

  const cargarLibros = async () => {
    try { 
      const data = await apiService.getLibros(); 
      setLibros(data || []); 
    } catch (err) { 
      console.error(err); 
    }
  };

  const indexOfLastLibro = paginaActual * librosPorPagina;
  const indexOfFirstLibro = indexOfLastLibro - librosPorPagina;
  const librosPaginados = libros.slice(indexOfFirstLibro, indexOfLastLibro);

  // Generar el total de números de páginas necesarios
  const totalPaginas = Math.ceil(libros.length / librosPorPagina);
  const numeroPaginas = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numeroPaginas.push(i);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convertimos el año a número antes de enviarlo si el usuario escribió algo
      const libroAEnviar = {
        ...newLibro,
        anio: newLibro.anio ? parseInt(newLibro.anio, 10) : null
      };

      await apiService.createLibro(libroAEnviar);
      
      // Reiniciar el formulario
      setNewLibro({
        foto: '',
        titulo: '',
        autor: '',
        editorial: '',
        anio: '',
        adquisicion: '',
        descripcion: ''
      });
      
      cargarLibros();
      // Regresa de forma amigable a la página 1 al insertar un nuevo libro
      setPaginaActual(1);
    } catch (err) { 
      alert(err.message); 
    }
  };

  return (
    <div className="row g-4">
      {/* 2. GUARDIÁN VISUAL: El formulario solo se inyecta en el DOM si es ADMIN */}
      {isAdmin && (
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5 className="card-title fw-bold text-info mb-3">Añadir Nuevo Libro</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small">Título</label>
                  <input type="text" className="form-control form-control-sm" value={newLibro.titulo} onChange={e => setNewLibro({...newLibro, titulo: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Autor</label>
                  <input type="text" className="form-control form-control-sm" value={newLibro.autor} onChange={e => setNewLibro({...newLibro, autor: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small">URL de la Foto</label>
                  <input type="text" className="form-control form-control-sm" value={newLibro.foto} onChange={e => setNewLibro({...newLibro, foto: e.target.value})} />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Editorial</label>
                  <input type="text" className="form-control form-control-sm" value={newLibro.editorial} onChange={e => setNewLibro({...newLibro, editorial: e.target.value})} />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Año</label>
                  <input type="number" className="form-control form-control-sm" value={newLibro.anio} onChange={e => setNewLibro({...newLibro, anio: e.target.value})} />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Adquisición (Origen/Tienda)</label>
                  <input type="text" className="form-control form-control-sm" value={newLibro.adquisicion} onChange={e => setNewLibro({...newLibro, adquisicion: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="form-label small">Descripción</label>
                  <textarea className="form-control form-control-sm" rows="2" value={newLibro.descripcion} onChange={e => setNewLibro({...newLibro, descripcion: e.target.value})}></textarea>
                </div>
                <button type="submit" className="btn btn-info text-white btn-sm w-100">Registrar Libro</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. DISEÑO INTELIGENTE: Si es ADMIN usa col-md-8, si es ESTUDIANTE se expande a col-md-12 */}
      <div className={isAdmin ? "col-md-8" : "col-md-12"}>
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title fw-bold mb-3">Catálogo de Libros</h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Foto</th>
                    <th>Título / Autor</th>
                    <th>Editorial / Año</th>
                    <th>Adquisición</th>
                    <th>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {librosPaginados.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-3">
                        No hay libros registrados en el catálogo.
                      </td>
                    </tr>
                  ) : (
                    librosPaginados.map(l => (
                      <tr key={l.id}>
                        <td><strong>#{l.id}</strong></td>
                        <td>
                          {l.foto ? (
                            <img src={l.foto} alt={l.titulo} style={{ width: '40px', height: '50px', objectFit: 'cover' }} className="rounded shadow-sm" />
                          ) : (
                            <span className="text-muted small">Sin foto</span>
                          )}
                        </td>
                        <td>
                          <span className="fw-bold d-block">{l.titulo}</span>
                          <span className="text-muted small">{l.autor}</span>
                        </td>
                        <td>
                          <span className="d-block">{l.editorial || '-'}</span>
                          <span className="text-muted small">{l.anio || '-'}</span>
                        </td>
                        <td>
                          <span className="small">{l.adquisicion || '-'}</span>
                        </td>
                        <td>
                          <span className="small text-wrap d-block" style={{ maxWidth: '250px' }}>
                            {l.descripcion || '-'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* NUEVA BARRA DE PAGINACIÓN (BOOTSTRAP STYLED) */}
            {totalPaginas > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-3">
                <div className="small text-muted">
                  Mostrando del <strong>{indexOfFirstLibro + 1}</strong> al{' '}
                  <strong>{Math.min(indexOfLastLibro, libros.length)}</strong> de{' '}
                  <strong>{libros.length}</strong> libros.
                </div>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    {/* Botón Anterior */}
                    <li className={`page-item ${paginaActual === 1 ? 'disabled' : ''}`}>
                      <button className="page-item page-link" onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}>
                        Anterior
                      </button>
                    </li>
                    
                    {/* Números Interactivos */}
                    {numeroPaginas.map(num => (
                      <li key={num} className={`page-item ${paginaActual === num ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => setPaginaActual(num)}>
                          {num}
                        </button>
                      </li>
                    ))}

                    {/* Botón Siguiente */}
                    <li className={`page-item ${paginaActual === totalPaginas ? 'disabled' : ''}`}>
                      <button className="page-item page-link" onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))}>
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