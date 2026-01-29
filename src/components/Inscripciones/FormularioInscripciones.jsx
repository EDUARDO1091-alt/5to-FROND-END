import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { SoloNumeros } from '../../utils/validaciones';
const FormularioInscripciones = ({ InscripcionAEditar, onClose, onGuardar, notificacion, abrirModal, datoForaneo, idForaneo }) => {

  const [form, setForm] = useState({
    id: '',
    estudiante_id: '',
    curso_id: '',
    fecha: '',
    observacion: ''
  });

  const [activeField, setActiveField] = useState(null); // 'estudiante' or 'curso'
  const [displayEstudiante, setDisplayEstudiante] = useState('');
  const [displayCurso, setDisplayCurso] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Cargar datos si estamos editando
  useEffect(() => {
    if (InscripcionAEditar) {
      setForm({
        ...InscripcionAEditar,
        estudiante_id: InscripcionAEditar.estudiante_id || InscripcionAEditar.estudiante?.id,
        curso_id: InscripcionAEditar.curso_id || InscripcionAEditar.curso?.id,
        fecha: InscripcionAEditar.fecha ? InscripcionAEditar.fecha.split('T')[0] : ''
      });
      // Set display values. Assuming InscripcionAEditar has these fields (joined from backend or similar)
      const nombreEst = (InscripcionAEditar.nombre || '') + ' ' + (InscripcionAEditar.apellido || '');
      // If we don't have the names, we might show ID, but let's try to show what we have.
      setDisplayEstudiante(nombreEst.trim() !== '' ? nombreEst : InscripcionAEditar.estudiante_id);
      setDisplayCurso(InscripcionAEditar.nombre_curso || InscripcionAEditar.descripcion || InscripcionAEditar.curso_id);
      
    } else {
      setForm({
        id: '', estudiante_id: '', curso_id: '', fecha: '', observacion: ''
      });
      setDisplayEstudiante('');
      setDisplayCurso('');
    }
  }, [InscripcionAEditar]);

  // 2. Actualizar form cuando vuelve del modal (Foreign Key Selection)
  useEffect(() => {
    if (idForaneo && idForaneo !== "0" && activeField) {
      if (activeField === 'estudiante') {
        setForm(prev => ({ ...prev, estudiante_id: idForaneo }));
        setDisplayEstudiante(datoForaneo);
      } else if (activeField === 'curso') {
        setForm(prev => ({ ...prev, curso_id: idForaneo }));
        setDisplayCurso(datoForaneo);
      }
    }
  }, [idForaneo, datoForaneo, activeField]);

  // 3. Manejador de cambios en los inputs standard
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validaciones básicas
    if (!form.estudiante_id || !form.curso_id || !form.fecha) {
        notificacion("Por favor complete todos los campos requeridos", "error");
        setLoading(false);
        return;
    }

    const token = localStorage.getItem('token');
    const method = InscripcionAEditar ? 'put' : 'post';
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

      alert(InscripcionAEditar ? 'Inscripcion actualizada' : 'Inscripcion registrado');
      onGuardar(); 
      onClose();   

    } catch (err) {
      if (err.response && err.response.data) {
         // Using setError for local display or notificacion depending on preference.
         // Given previous code used setError but also notificacion, I'll stick to a mixed approach or standard.
         // Previous code used 'setError'.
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
          <label>Estudiante</label>
          <input 
            type="text" 
            name="estudiante_id"  
            value={displayEstudiante} 
            onChange={() => {}}
            onClick={() => { setActiveField('estudiante'); abrirModal('estudiante'); }} 
            readOnly
            required 
            placeholder="Seleccionar Estudiante"
            className="form-control"
            style={{cursor: 'pointer', backgroundColor: '#fff'}}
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
          <label>Curso</label>
          <input 
            type="text" 
            name="curso_id" 
            value={displayCurso} 
            onChange={() => {}}
            onClick={() => { setActiveField('curso'); abrirModal('curso'); }} 
            readOnly
            required
            placeholder="Seleccionar Curso"
            className="form-control"
            style={{cursor: 'pointer', backgroundColor: '#fff'}}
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