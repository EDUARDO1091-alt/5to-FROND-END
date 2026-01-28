import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from "../../services/apirest";

const FormularioUsuarios = ({ usuarioAEditar, onClose, onGuardar, notificacion }) => {

  // 1. Estado inicial del formulario
  const [form, setForm] = useState({
    usu_usuario: '',
    usu_contrasena: '',
    usu_nombre: '',
    usu_correo: '',
    usu_fecha_registro: '',
    usu_rol: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (usuarioAEditar) {
      setForm({
        ...usuarioAEditar,
        // Formatear la fecha para que el input type="date" la lea bien (YYYY-MM-DD)
        usu_fecha_registro: usuarioAEditar.usu_fecha_registro
          ? usuarioAEditar.usu_fecha_registro.split('T')[0]
          : ''
      });
    } else {
      // Limpiar formulario para nuevo registro explícitamente
      setForm({
        usu_usuario: '', 
        usu_contrasena: '', 
        usu_nombre: '', 
        usu_correo: '',
        usu_fecha_registro: '', 
        usu_rol: ''
      });
    }
  }, [usuarioAEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  // 4. Envío del formulario (Create o Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = localStorage.getItem('token');

    // Determinar si es POST (crear) o PUT (editar)
    const method = usuarioAEditar ? 'put' : 'post';
    const url = usuarioAEditar
      ? apiUrl + `usuarios/${usuarioAEditar.usu_id}` 
      : apiUrl + 'usuarios';

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      notificacion(usuarioAEditar ? 'Usuario actualizado' : 'Usuario registrado');
      onGuardar(); 
      onClose();   

    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Error al guardar');
      } else {
        setError('Ocurrió un error inesperado');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h3>{usuarioAEditar ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>

      {error && <p className="alert alert-danger">{error}</p>}

      {/* CAMBIO 1: autoComplete="off" en el form general */}
      <form onSubmit={handleSubmit} autoComplete="off">
        
        <div className="form-group">
          <label>Usuario:</label>
          <input
            type="text" 
            name="usu_usuario" 
            value={form.usu_usuario} 
            onChange={handleChange}
            required 
            maxLength="20" // Aumenté un poco el limite por si acaso
            className="form-control"
            // CAMBIO 2: Evita que el navegador sugiera nombres anteriores
            autoComplete="off" 
          />
        </div>

        <div className="form-group">
          <label>Contraseña:</label>
          <input
            type="password" 
            name="usu_contrasena" 
            value={form.usu_contrasena} 
            onChange={handleChange}
            required
            className="form-control"
            // CAMBIO 3: "new-password" fuerza al navegador a no rellenar con tu clave guardada
            autoComplete="new-password" 
          />
        </div>

        <div className="form-group">
          <label>Nombre:</label>
          <input
            type="text" 
            name="usu_nombre" 
            value={form.usu_nombre} 
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Correo:</label>
          <input
            type="email" 
            name="usu_correo" 
            value={form.usu_correo} 
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Fecha Registro:</label>
          <input
            type="date" 
            name="usu_fecha_registro" 
            value={form.usu_fecha_registro} 
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Rol:</label>
          {/* MEJORA: Usar un select en lugar de input text para evitar errores y estandarizar */}
          <select 
            name="usu_rol" 
            value={form.usu_rol} 
            onChange={handleChange} 
            className="form-control"
            required
          >
            <option value="">Seleccione un rol</option>
            <option value="admin">Administrador</option>
            <option value="usuario">Usuario</option>
            <option value="artista">Artista</option>
            <option value="visitante">Visitante</option>
          </select>
        </div>

        <div className="botones-accion" style={{ marginTop: '15px' }}>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" onClick={onClose} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioUsuarios;