import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { SoloLetras, SoloNumeros } from '../../utils/validaciones';
const FormularioInscripciones = ({ InscripcionAEditar, onClose, onGuardar, notificacion }) => {
  
  // 1. Estado inicial del formulario
  const [form, setForm] = useState({
    id: '',
    estudiante_id: '',
    nombre_estudiante: '',
    apellido_estudiante: '',
    curso_id: '',
    fecha: '',
    observacion: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2. useEffect: Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (InscripcionAEditar) {
      // Si recibimos un cliente, rellenamos el formulario
      setForm({
        ...InscripcionAEditar,
        // Truco importante: SQL devuelve la fecha completa (ISO), pero el input type="date"
        // solo acepta el formato YYYY-MM-DD. Hacemos un split para cortarla.
        fecha: InscripcionAEditar.fecha 
            ? InscripcionAEditar.fecha.split('T')[0] 
            : ''
      });
    } else {
      // Si no hay cliente, limpiamos el formulario (Modo CREAR)
      setForm({
        id: '', estudiante_id: '', nombre_estudiante: '', apellido_estudiante: '', curso_id: '', fecha: '', observacion: ''
      });
    }
  }, [InscripcionAEditar]);

  // 3. Manejador de cambios en los inputs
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
    if (SoloLetras(form.nombre_estudiante) === false) {
      notificacion('El nombre debe contener solo letras');
      return;
    }
    if (SoloLetras(form.apellido_estudiante) === false) {
      notificacion('El apellido debe contener solo letras');
      return;
    }
    if (SoloNumeros(form.estudiante_id) === false) {
      notificacion('El estudiante id debe contener solo numeros');
      return;
    }
    if (SoloNumeros(form.curso_id) === false) {
      notificacion('El curso id debe contener solo numeros');
      return;
    }

    const token = localStorage.getItem('token');
    
    // Determinar si es POST (crear) o PUT (editar)
    const method = InscripcionAEditar ? 'put' : 'post';
    // Si editamos, agregamos el ID a la URL. Si creamos, usamos la URL base.
    const url = InscripcionAEditar 
        ? `http://localhost:5000/api/Inscripciones/${InscripcionAEditar.id}`
        : 'http://localhost:5000/api/Inscripciones';

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      // Si todo sale bien:
      alert(InscripcionAEditar ? 'Inscripcion actualizada' : 'Inscripcion registrado');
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
      <h3>{InscripcionAEditar ? 'Editar Inscripcion' : 'Nueva Inscripcion'}</h3>
      
      {error && <p className="alert alert-danger">{error}</p>}

      <form onSubmit={handleSubmit}>
        

        <div className="form-group">
          <label>Estudiante id</label>
          <input 
            type="text" name="estudiante_id" value={form.estudiante_id} onChange={handleChange} 
            required 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Nombre estudiante</label>
          <input 
            type="text" name="nombre_estudiante" value={form.nombre_estudiante} onChange={handleChange} 
            required 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Apellido estudiante</label>
          <input 
            type="text" name="apellido_estudiante" value={form.apellido_estudiante} onChange={handleChange} 
            required 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Fecha</label>
          <input 
            type="date" name="fecha" value={form.fecha} onChange={handleChange} 
            required 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Curso id</label>
          <input 
            type="text" name="curso_id" value={form.curso_id} onChange={handleChange} 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Observacion</label>
          <input 
            type="text" name="observacion" value={form.observacion} onChange={handleChange} 
            required 
            className="form-control"
          />
        </div>

        <div className="botones-accion" style={{ marginTop: '15px' }}>
          <button type="submit" className="btn btn-primary">
            {/* {loading ? 'Guardando...' : 'Guardar'} */}
            Guardar
          </button>
          <button type="button" onClick={onClose} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioInscripciones;