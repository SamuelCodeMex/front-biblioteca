const API_BASE_URL = "https://dominio-00001.duckdns.org/api"

// Función auxiliar para obtener las cabeceras con el token JWT de forma automática
const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token_biblioteca');
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// FUNCIÓN AUXILIAR: Decodifica el JWT para extraer los roles/claims del usuario
const extraerRolDelToken = (token) => {
  try {
    const payloadBase64 = token.split('.')[1]; 
    const payloadDecodificado = JSON.parse(atob(payloadBase64));
    
    //console.log("CONTENIDO REAL DEL JWT PAYLOAD:", payloadDecodificado);

    // 1. Buscamos en todas las propiedades comunes de Spring Security
    let rolesRaw = payloadDecodificado.roles || 
                   payloadDecodificado.role || 
                   payloadDecodificado.authorities || 
                   payloadDecodificado.sub; // Por si acaso

    let rolDetectado = "";

    // 2. Si el resultado es un Arreglo (Muy común en Spring Security)
    if (Array.isArray(rolesRaw)) {
      // Si viene como [{authority: "ROLE_ADMIN"}] o ["ROLE_ADMIN"]
      const primerElemento = rolesRaw[0];
      rolDetectado = typeof primerElemento === 'object' && primerElemento !== null
        ? primerElemento.authority || primerElemento.role || ""
        : primerElemento;
    } else if (typeof rolesRaw === 'string') {
      // 3. Si viene como un texto plano separado por comas o directo
      rolDetectado = rolesRaw;
    }

    // 4. Limpiamos espacios y quitamos el prefijo ROLE_ si existe
    rolDetectado = rolDetectado.trim().toUpperCase();
    if (rolDetectado.includes("ROLE_")) {
      rolDetectado = rolDetectado.replace("ROLE_", "");
    }

    //console.log("ROL PROCESADO Y ASIGNADO:", rolDetectado);
    return rolDetectado || "EXTERNO";

  } catch (error) {
    console.error(" Error crítico al decodificar el rol del token:", error);
    return "EXTERNO"; 
  }
};

// Nueva función para obtener la lista completa de roles directo en el Login
export const extraerTodosLosRoles = (token) => {
  try {
    const payloadBase64 = token.split('.')[1]; 
    const payloadDecodificado = JSON.parse(atob(payloadBase64));
    let rolesRaw = payloadDecodificado.roles || payloadDecodificado.role || payloadDecodificado.authorities || [];
    
    if (Array.isArray(rolesRaw)) {
      return rolesRaw.map(r => (typeof r === 'object' ? r.authority || r.role : r).replace("ROLE_", "").trim().toUpperCase());
    } else if (typeof rolesRaw === 'string') {
      return [rolesRaw.replace("ROLE_", "").trim().toUpperCase()];
    }
    return ["EXTERNO"];
  } catch (e) {
    return ["EXTERNO"];
  }
};

const handleResponse = async (response) => {
  // Si el servidor responde 401 o 403, significa que el token expiró o es inválido
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('token_biblioteca');
    localStorage.removeItem('rol_biblioteca'); 
    window.location.reload(); // Recarga para mandar al usuario al Login
    throw new Error("Sesión expirada o no autorizada");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error: ${response.status}`);
  }
  
  return response.status === 204 ? null : response.json();
};

export const apiService = {
  // Autenticación
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) throw new Error("Credenciales incorrectas");
    
    const token = await response.text();
    const tokenLimpio = token.trim();

    // Extraemos el rol del token obtenido y lo guardamos localmente
    const rol = extraerRolDelToken(tokenLimpio);
    localStorage.setItem('rol_biblioteca', rol); 

    return tokenLimpio;
  },

  // Usuarios y Roles
  getUsuarios: () => fetch(`${API_BASE_URL}/usuarios`, { headers: getHeaders() }).then(handleResponse),
  createUsuario: (data) => fetch(`${API_BASE_URL}/usuarios`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),
  
  getRoles: () => fetch(`${API_BASE_URL}/roles`, { headers: getHeaders() }).then(handleResponse),
  createRol: (data) => fetch(`${API_BASE_URL}/roles`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),
  
  asignarRoles: (usuarioId, rolesIds) => fetch(`${API_BASE_URL}/usuarios/${usuarioId}/roles`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(rolesIds)
  }).then(handleResponse),

  // Actualizar un usuario completo o sus estados (como el campo 'activo')
  

  // 1. Para guardar los cambios del formulario de edición (Nombre, Edad, Email, etc.)
  updateUsuario: (usuarioId, usuarioCompleto) => 
    fetch(`${API_BASE_URL}/usuarios/${usuarioId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(usuarioCompleto)
    }).then(handleResponse),

  // 2. Para el switch de Activo/Inactivo exclusivamente
  toggleActivoUsuario: (usuarioId, esActivo) => 
    fetch(`${API_BASE_URL}/usuarios/${usuarioId}/activo?activo=${esActivo}`, {
      method: 'PATCH',
      headers: getHeaders()
    }).then(handleResponse),

  // Libros
  getLibros: () => fetch(`${API_BASE_URL}/libros`, { headers: getHeaders() }).then(handleResponse),
  createLibro: (data) => fetch(`${API_BASE_URL}/libros`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Préstamos
  getPrestamos: () => fetch(`${API_BASE_URL}/prestamos`, { headers: getHeaders() }).then(handleResponse),
  getMisPrestamos: () => fetch(`${API_BASE_URL}/prestamos/mis-prestamos`, { headers: getHeaders() }).then(handleResponse),
  createPrestamo: (data) => fetch(`${API_BASE_URL}/prestamos`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Multas
  getMultas: () => fetch(`${API_BASE_URL}/multas`, { headers: getHeaders() }).then(handleResponse),
  
  // Endpoint para que estudiantes/profesores carguen sus propias multas
  getMisMultas: () => fetch(`${API_BASE_URL}/multas/mis-multas`, { headers: getHeaders() }).then(handleResponse),
  
  createMulta: (data) => fetch(`${API_BASE_URL}/multas`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),
  updateMulta: (multaId, data) => fetch(`${API_BASE_URL}/multas/${multaId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse),
};