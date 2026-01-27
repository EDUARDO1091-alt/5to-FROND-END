import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { urlApi } from '../../services/apirest.js';
import { validarSoloLetras, validarCorreo, validarPassword, validarTelefono, verificarSoloLetras, verificarCorreo, verificarTelefono } from '../../utils/validaciones.js';
import '../../css/formularioPro.css';

const FormularioProfesores = ({ profesoresEditar, onClose, onGuardar, notificacion }) => {

  // 1. Estado inicial del formulario
  const [form, setForm] = useState({
    id: '',
    nombre: '',
    apellido: '',
    telefono: '',
    correo: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2. useEffect: Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (profesoresEditar) {
      // Si recibimos un cliente, rellenamos el formulario
      setForm({
        ...profesoresEditar,
        // Truco importante: SQL devuelve la password completa (ISO), pero el input type="date"
        // solo acepta el formato YYYY-MM-DD. Hacemos un split para cortarla.
        password: ''

      });
    } else {
      // Si no hay cliente, limpiamos el formulario (Modo CREAR)
      setForm({
        id: '', nombre: '', apellido: '', telefono: '', correo: '', password: ''
      });
    }
  }, [profesoresEditar]);

  // 3. Manejador de cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validación para campos que solo aceptan letras
    if (name === 'nombre' || name === 'apellido') {
      const soloLetras = validarSoloLetras(value);
      setForm(prev => ({ ...prev, [name]: soloLetras }));
    } else if (name === 'correo') {
      const correoValido = validarCorreo(value);
      setForm(prev => ({ ...prev, [name]: correoValido }));
    } else if (name === 'password') {
      const passwordValido = validarPassword(value);
      setForm(prev => ({ ...prev, [name]: passwordValido }));
    } else if (name === 'telefono') {
      const telefonoValido = validarTelefono(value);
      setForm(prev => ({ ...prev, [name]: telefonoValido}));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  // 4. Envío del formulario (Create o Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validación de que nombre y apellido solo contengan letras
    if (!verificarSoloLetras(form.nombre)) {
      notificacion('El nombre solo debe contener letras');
      setLoading(false);
      return;
    }
    if (!verificarSoloLetras(form.apellido)) {
      notificacion('El apellido solo debe contener letras');
      setLoading(false);
      return;
    }

    // Validación de que el teléfono solo contenga números
    if (!verificarTelefono(form.telefono)) {
      notificacion('El teléfono solo debe contener números (10 dígitos)');
      setLoading(false);
      return;
    }

    // Validación de que el correo tenga formato válido
    if (!verificarCorreo(form.correo)) {
      notificacion('El correo debe tener formato válido (ej: usuario@dominio.com)');
      setLoading(false);
      return;
    }

    // Validación adicional para la contraseña (solo en modo creación)
    if (!profesoresEditar) {
      if (form.password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres');
        setLoading(false);
        return;
      }
      if (form.password.length > 12) {
        setError('La contraseña debe tener máximo 12 caracteres');
        setLoading(false);
        return;
      }
    }

    const token = localStorage.getItem('token');

    // Determinar si es POST (crear) o PUT (editar)
    const method = profesoresEditar ? 'put' : 'post';
    // Si editamos, agregamos el ID a la URL. Si creamos, usamos la URL base.
    const url = profesoresEditar
      ? `${urlApi}profesores/${profesoresEditar.id}`
      : `${urlApi}profesores`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      // Si todo sale bien:
      alert(profesoresEditar ? 'Profesor actualizado' : 'Profesor registrado');
      onGuardar(); // Llamamos a la función del padre para recargar la tabla
      onClose();   // Cerramos el modal

    } catch (err) {
      // Manejo de errores (ej: Cédula duplicada 409, Error servidor 500)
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
      <h2>Formulario de Profesores</h2>
      <h3>{profesoresEditar ? 'Editar Profesor' : 'Nuevo Profesor'}</h3>
        {error && <p className="alert alert-danger">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange} required className="form-control"
              placeholder='Ingrese el Nombre' />
          </div>

          <div className="form-group">
            <label>Apellido</label>
            <input type="text" name="apellido" value={form.apellido} onChange={handleChange} required className="form-control"
              placeholder='Ingrese el Apellido' />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input type="tel" name="telefono" value={form.telefono} pattern="09[0-9]{8}" onChange={handleChange}
              title="Debe comenzar con 09 y tener 10 dígitos" maxLength="10" required className="form-control"
              placeholder='09XXXXXXXX' />
          </div>

          <div className="form-group">
            <label>Correo</label>
            <input type="email" name="correo" value={form.correo} onChange={handleChange} required className="form-control"
              placeholder='Ingrese el Correo' />
          </div>

          {!profesoresEditar && (
            <div className="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required className="form-control"
                maxLength="12" placeholder='Ingrese la Contraseña' />
            </div>
          )}

          <div className="botones-acciones" style={{ marginTop: '15px' }}>
            <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Guardando...' : 'Guardar'}</button>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ marginLeft: '10px' }}>Cancelar</button>
          </div>
        </form>
      </div>
  );
}

export default FormularioProfesores;