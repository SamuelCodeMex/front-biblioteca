import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export default function Multas() {
  const [multas, setMultas] = useState([]);
  const [form, setForm] = useState({ usuarioId: '', prestamoId: '', descripcion: '', estado: 'ACTIVA' });

  const userRole = localStorage.getItem('rol_biblioteca') || 'EXTERNO'; 
  const esAdmin = userRole === 'ADMIN';

  const [paginaActual, setPaginaActual] = useState(1);
  const multasPorPagina = 10; 

  const cargarMultas = async () => {
    try { 
      const data = esAdmin ? await apiService.getMultas() : await apiService.getMisMultas();
      setMultas(data || []); 
    } catch(e) { 
      console.error(e); 
    }
  };

  useEffect(() => { cargarMultas(); }, []);

  // Cálculos directos
  const indexOfLastMulta = paginaActual * multasPorPagina;
  const indexOfFirstMulta = indexOfLastMulta - multasPorPagina;
  const totalPaginas = Math.ceil(multas.length / multasPorPagina);
  
  const numeroPaginas = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numeroPaginas.push(i);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      usuario: { id: parseInt(form.usuarioId) },
      prestamo: { id: parseInt(form.prestamoId) },
      descripcion: form.descripcion,
      estado: form.estado
    };
    try {
      await apiService.createMulta(payload);
      setForm({ usuarioId: '', prestamoId: '', descripcion: '', estado: 'ACTIVA' });
      await cargarMultas();
      setPaginaActual(1);
    } catch(err) { 
      const mensajeError = err.response?.data?.message || "Error en datos ingresados o de conexión.";
      alert(mensajeError); 
    }
  };

  const marcarComoSaldada = async (multa) => {
    try {
      await apiService.updateMulta(multa.id, {
        descripcion: "Pago realizado / " + multa.descripcion,
        estado: "SALDADA"
      });
      await cargarMultas();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="row g-4">
      {esAdmin && (
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5 className="card-title fw-bold text-danger mb-1">Aplicar Multa</h5>
              {/* CORREGIDO AQUÍ: Se cambió <h7> por un <span> con clases de Bootstrap */}
              <span className="fw-bold text-muted small d-block mb-3">
                (Asegúrate de que sean correctos los id's)
              </span>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small">ID Usuario</label>
                  <input type="number" className="form-control form-control-sm" value={form.usuarioId} onChange={e => setForm({...form, usuarioId: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small">ID Préstamo</label>
                  <input type="number" className="form-control form-control-sm" value={form.prestamoId} onChange={e => setForm({...form, prestamoId: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Descripción</label>
                  <input type="text" className="form-control form-control-sm" value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small">Estado</label>
                  <select className="form-select form-select-sm" value={form.estado} onChange={e => setForm({...form, estado: e.target.value})}>
                    <option value="ACTIVA">ACTIVA</option>
                    <option value="PENDIENTE">PENDIENTE</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-danger btn-sm w-100">Sancionar</button>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className={esAdmin ? "col-md-8" : "col-md-12"}>
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title fw-bold mb-3">Registro de Sanciones</h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                    {esAdmin && <th>Acción</th>}
                  </tr>
                </thead>
                <tbody>
                  {multas.length === 0 ? (
                    <tr>
                      <td colSpan={esAdmin ? 5 : 4} className="text-center text-muted py-3">
                        No se encontraron registros de sanciones.
                      </td>
                    </tr>
                  ) : (
                    multas.slice(indexOfFirstMulta, indexOfLastMulta).map(m => (
                      <tr key={m.id}>
                        <td><strong>#{m.id}</strong></td>
                        <td>#{m.usuarioId}</td>
                        <td>{m.descripcion}</td>
                        <td>
                          <span className={`badge ${m.estado === 'SALDADA' ? 'bg-success' : 'bg-danger'}`}>
                            {m.estado}
                          </span>
                        </td>
                        {esAdmin && (
                          <td>
                            {m.estado !== 'SALDADA' && (
                              <button type="button" className="btn btn-sm btn-outline-success py-0" onClick={() => marcarComoSaldada(m)}>Saldar</button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPaginas > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-3">
                <div className="small text-muted">
                  Mostrando del <strong>{indexOfFirstMulta + 1}</strong> al{' '}
                  <strong>{Math.min(indexOfLastMulta, multas.length)}</strong> de{' '}
                  <strong>{multas.length}</strong> sanciones.
                </div>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${paginaActual === 1 ? 'disabled' : ''}`}>
                      <button type="button" className="page-link" onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}>
                        Anterior
                      </button>
                    </li>
                    
                    {numeroPaginas.map(num => (
                      <li key={num} className={`page-item ${paginaActual === num ? 'active' : ''}`}>
                        <button type="button" className="page-link" onClick={() => setPaginaActual(num)}>
                          {num}
                        </button>
                      </li>
                    ))}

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