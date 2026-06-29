import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  
  const [newUser, setNewUser] = useState({ 
    nombre: '', primerApellido: '', segundoApellido: '', 
    email: '', password: '', direccion: '', foto: '',
    edad: '' 
  });
  
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [usuarioDetalle, setUsuarioDetalle] = useState(null);

  // ESTADOS DE EDICIÓN
  const [editingId, setEditingId] = useState(null); 
  const [editForm, setEditForm] = useState({
    nombre: '', primerApellido: '', segundoApellido: '', email: '', direccion: '', edad: ''
  });

  // ESTADOS NUEVOS: PAGINACIÓN
  const [paginaActual, setPaginaActual] = useState(1);
  const usuariosPorPagina = 11;

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const u = await apiService.getUsuarios();
      const r = await apiService.getRoles();
      setUsuarios(u || []);
      setRoles(r || []);
    } catch (err) {
      alert("Error cargando usuarios/roles: " + err.message);
    }
  };

  // LÓGICA DE PROCESAMIENTO PARA PAGINACIÓN
  const indexOfLastUser = paginaActual * usuariosPorPagina;
  const indexOfFirstUser = indexOfLastUser - usuariosPorPagina;
  // Estos son los 20 usuarios que se renderizarán en la página actual:
  const usuariosPaginados = usuarios.slice(indexOfFirstUser, indexOfLastUser);

  // Generar el total de números de páginas necesarios
  const numeroPaginas = [];
  for (let i = 1; i <= Math.ceil(usuarios.length / usuariosPorPagina); i++) {
    numeroPaginas.push(i);
  }

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const edadNum = parseInt(newUser.edad, 10);
    if (isNaN(edadNum) || edadNum <= 0 || edadNum > 120) {
      alert("Por favor, introduce una edad válida (número positivo entre 1 y 120 años).");
      return;
    }

    try {
      await apiService.createUsuario({ ...newUser, edad: edadNum, activo: true });
      setNewUser({ nombre: '', primerApellido: '', segundoApellido: '', email: '', password: '', direccion: '', foto: '', edad: '' });
      cargarDatos();
      alert("Usuario registrado con éxito 🎉");
    } catch (err) { 
      // Mostrará: "El email ya existe en el sistema." sin recargar ni romper la app
      alert(err.message || "Error al registrar usuario"); 
    }
  };

  const handleStartEdit = (usuario) => {
    setEditingId(usuario.id);
    setEditForm({
      nombre: usuario.nombre,
      primerApellido: usuario.primerApellido,
      segundoApellido: usuario.segundoApellido || '',
      email: usuario.email,
      direccion: usuario.direccion || '',
      edad: usuario.edad || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ nombre: '', primerApellido: '', segundoApellido: '', email: '', direccion: '', edad: '' });
  };

  const handleAsignarRoles = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      await apiService.asignarRoles(selectedUser, selectedRoles.map(Number));
      alert("Roles asignados exitosamente");
      setSelectedRoles([]);
      setSelectedUser('');
      await cargarDatos();
    } catch (err) { alert(err.message); }
  };

  const handleSaveEdit = async (id, usuarioOriginal) => {
    const edadNum = parseInt(editForm.edad, 10);
    if (isNaN(edadNum) || edadNum <= 0 || edadNum > 120) {
      alert("Por favor, introduce una edad válida (número positivo entre 1 y 120 años) al editar.");
      return;
    }

    try {
      const usuarioActualizado = {
        ...usuarioOriginal,
        ...editForm,
        edad: edadNum
      };

      await apiService.updateUsuario(id, usuarioActualizado);
      setEditingId(null); 
      await cargarDatos(); 
      alert("Usuario actualizado con éxito");
    } catch (err) {
      // En caso de colisión de email al editar, también saltará de forma controlada
      alert("No se pudo actualizar: " + (err.message || "Error desconocido"));
    }
  };

  const handleToggleActivo = async (usuario) => {
    try {
      const nuevoEstado = !usuario.activo;
      await apiService.toggleActivoUsuario(usuario.id, nuevoEstado);
      await cargarDatos();
    } catch (err) {
      alert("Error al cambiar el estado del usuario: " + err.message);
    }
  };
  
  const handleRoleCheckboxChange = (roleId) => {
    setSelectedRoles(prev => 
      prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]
    );
  };

  return (
    <div className="row g-4">
      {/* Formulario Registro */}
      <div className="col-lg-4">
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title fw-bold text-primary mb-3">Registrar Usuario</h5>
            <form onSubmit={handleCreateUser}>
              <div className="mb-2">
                <label className="form-label small">Nombre</label>
                <input type="text" className="form-control form-control-sm" value={newUser.nombre} onChange={e => setNewUser({...newUser, nombre: e.target.value})} required />
              </div>
              <div className="mb-2">
                <label className="form-label small">Primer Apellido</label>
                <input type="text" className="form-control form-control-sm" value={newUser.primerApellido} onChange={e => setNewUser({...newUser, primerApellido: e.target.value})} required />
              </div>
              <div className="mb-2">
                <label className="form-label small">Segundo Apellido <span className="text-muted">(Opcional)</span></label>
                <input type="text" className="form-control form-control-sm" value={newUser.segundoApellido} onChange={e => setNewUser({...newUser, segundoApellido: e.target.value})} />
              </div>
              <div className="mb-2">
                <label className="form-label small">Edad</label>
                <input type="number" className="form-control form-control-sm" min="1" max="120" placeholder="Ej. 25" value={newUser.edad} onChange={e => setNewUser({...newUser, edad: e.target.value})} required />
              </div>
              <div className="mb-2">
                <label className="form-label small">Email</label>
                <input type="email" className="form-control form-control-sm" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
              </div>
              <div className="mb-2">
                <label className="form-label small">Contraseña</label>
                <input type="password" className="form-control form-control-sm" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
              </div>
              <div className="mb-2">
                <label className="form-label small">Dirección</label>
                <input type="text" className="form-control form-control-sm" value={newUser.direccion} onChange={e => setNewUser({...newUser, direccion: e.target.value})} />
              </div>
              <div className="mb-3">
                <label className="form-label small">URL de la Foto</label>
                <input type="url" className="form-control form-control-sm" placeholder="https://ejemplo.com/foto.jpg" value={newUser.foto} onChange={e => setNewUser({...newUser, foto: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm w-100">Guardar Usuario</button>
            </form>
          </div>
        </div>

        {/* Asignación de Roles */}
        <div className="card shadow-sm border-0 mt-4">
          <div className="card-body">
            <h5 className="card-title fw-bold text-success mb-3">Asignar Roles</h5>
            <form onSubmit={handleAsignarRoles}>
              <div className="mb-3">
                <select className="form-select form-select-sm" value={selectedUser} onChange={e => setSelectedUser(e.target.value)} required>
                  <option value="">Selecciona un usuario...</option>
                  {usuarios.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.primerApellido}</option>)}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small d-block fw-bold">Roles disponibles:</label>
                {roles.map(r => (
                  <div className="form-check form-check-inline" key={r.id}>
                    <input className="form-check-input" type="checkbox" id={`rol-${r.id}`} checked={selectedRoles.includes(r.id)} onChange={() => handleRoleCheckboxChange(r.id)} />
                    <label className="form-check-label small" htmlFor={`rol-${r.id}`}>{r.rol}</label>
                  </div>
                ))}
              </div>
              <button type="submit" className="btn btn-success btn-sm w-100" disabled={!selectedUser}>Actualizar Roles</button>
            </form>
          </div>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="col-lg-8">
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title fw-bold mb-3">Lista de Usuarios</h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Nombre Completo</th>
                    <th>Edad</th>
                    <th>Email</th>
                    <th>Roles</th>
                    <th className="text-center">Estado</th>
                    <th className="text-center" style={{ minWidth: '110px' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosPaginados.length === 0 ? (
                    <tr><td colSpan="7" className="text-center text-muted py-3">No hay usuarios registrados.</td></tr>
                  ) : (
                    usuariosPaginados.map(u => {
                      const isEditing = editingId === u.id;
                      return (
                        <tr key={u.id} className={isEditing ? 'table-warning' : ''}>
                          <td><strong>#{u.id}</strong></td>
                          
                          <td>
                            {isEditing ? (
                              <div className="d-flex flex-column gap-1 w-100" style={{ minWidth: '130px' }}>
                                <input type="text" className="form-control form-control-sm" placeholder="Nombre" value={editForm.nombre} onChange={e => setEditForm({...editForm, nombre: e.target.value})} />
                                <input type="text" className="form-control form-control-sm" placeholder="1er Apellido" value={editForm.primerApellido} onChange={e => setEditForm({...editForm, primerApellido: e.target.value})} />
                                <input type="text" className="form-control form-control-sm" placeholder="2do Apellido" value={editForm.segundoApellido} onChange={e => setEditForm({...editForm, segundoApellido: e.target.value})} />
                              </div>
                            ) : (
                              <>{u.nombre} {u.primerApellido} {u.segundoApellido || ''}</>
                            )}
                          </td>
                          
                          <td>
                            {isEditing ? (
                              <input 
                                type="number" 
                                className="form-control form-control-sm" 
                                min="1" 
                                max="120" 
                                style={{ minWidth: '75px' }}
                                value={editForm.edad} 
                                onChange={e => setEditForm({...editForm, edad: e.target.value})} 
                              />
                            ) : (
                              <>{u.edad ? `${u.edad} años` : '—'}</>
                            )}
                          </td>

                          <td>
                            {isEditing ? (
                              <input type="email" className="form-control form-control-sm" style={{ minWidth: '140px' }} value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                            ) : (
                              <>{u.email}</>
                            )}
                          </td>

                          <td>
                            {u.roles && u.roles.length > 0 ? (
                              u.roles.map((r, idx) => (
                                <span key={r.id || idx} className="badge bg-secondary me-1 text-capitalize">
                                  {typeof r === 'object' ? r.rol : r}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted small">Sin roles</span>
                            )}
                          </td>
                          
                          <td className="text-center">
                            <div className="form-check form-switch d-inline-block">
                              <input 
                                className="form-check-input" 
                                type="checkbox" 
                                role="switch"
                                id={`switch-${u.id}`}
                                checked={u.activo ?? false} 
                                onChange={() => handleToggleActivo(u)}
                                disabled={isEditing} 
                                style={{ cursor: 'pointer' }}
                              />
                            </div>
                          </td>

                          <td className="text-center">
                            {isEditing ? (
                              <div className="btn-group btn-group-sm">
                                <button className="btn btn-success" title="Guardar Cambios" onClick={() => handleSaveEdit(u.id, u)}>
                                  💾
                                </button>
                                <button className="btn btn-danger" title="Cancelar" onClick={handleCancelEdit}>
                                  ❌
                                </button>
                              </div>
                            ) : (
                              <div className="btn-group btn-group-sm">
                                <button className="btn btn-outline-warning" title="Editar datos" onClick={() => handleStartEdit(u)}>
                                  ✏️
                                </button>
                                <button className="btn btn-outline-info" title="Ver Perfil Completo" onClick={() => setUsuarioDetalle(u)}>
                                  👁️
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* COMPONENTE VISUAL DE PAGINACIÓN */}
            {numeroPaginas.length > 1 && (
              <nav className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  Mostrando {indexOfFirstUser + 1} - {Math.min(indexOfLastUser, usuarios.length)} de {usuarios.length} usuarios.
                </small>
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${paginaActual === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}>
                      Anterior
                    </button>
                  </li>
                  {numeroPaginas.map(numero => (
                    <li key={numero} className={`page-item ${paginaActual === numero ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setPaginaActual(numero)}>
                        {numero}
                      </button>
                    </li>
                  ))}
                  <li className={`page-item ${paginaActual === numeroPaginas.length ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPaginaActual(prev => Math.min(prev + 1, numeroPaginas.length))}>
                      Siguiente
                    </button>
                  </li>
                </ul>
              </nav>
            )}

          </div>
        </div>
      </div>

      {/* MODAL DE DETALLES */}
      {usuarioDetalle && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">📋 Ficha del Usuario</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setUsuarioDetalle(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="text-center mb-4">
                  <img 
                    src={usuarioDetalle.foto || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'} 
                    alt="Foto de perfil" 
                    className="rounded-circle img-thumbnail shadow-sm mb-2"
                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                    onError={(e) => { e.target.src = 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'; }}
                  />
                  <h4 className="fw-bold mb-0 text-dark">{usuarioDetalle.nombre} {usuarioDetalle.primerApellido}</h4>
                  <small className="text-muted">{usuarioDetalle.email}</small>
                </div>
                <hr />
                <div className="row g-3 small">
                  <div className="col-6">
                    <span className="text-muted d-block">Segundo Apellido:</span>
                    <strong className="text-dark">{usuarioDetalle.segundoApellido || '—'}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block">ID de Registro:</span>
                    <strong className="text-dark">#{usuarioDetalle.id}</strong>
                  </div>
                  <div className="col-12">
                    <span className="text-muted d-block">🏠 Dirección de Domicilio:</span>
                    <strong className="text-dark">{usuarioDetalle.direccion || 'No registrada'}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block">📞 Teléfono:</span>
                    <strong className="text-dark">{usuarioDetalle.telefono || '—'}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block">🎂 Edad:</span>
                    <strong className="text-dark">{usuarioDetalle.edad ? `${usuarioDetalle.edad} años` : '—'}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}