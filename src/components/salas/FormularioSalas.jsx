import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { urlApi } from '../../services/apirest.js';

const FormularioSalas = ({ salaAEditar, onClose, onGuardar, notificacion }) => {

  // 1. Estado inicial del formulario adaptado a SALAS
  const [form, setForm] = useState({
    sal_id: '',
    sal_nombre: '',
    sal_piso: '',
    sal_tipo: '',
    sal_capacidad: '',
    sal_area: '',
    sal_estado: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2. Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (salaAEditar) {
      setForm(salaAEditar);
    } else {
      // Limpiar formulario (Modo CREAR)
      setForm({
        sal_id: '',
        sal_nombre: '',
        sal_piso: '',
        sal_tipo: '',
        sal_capacidad: '',
        sal_area: '',
        sal_estado: ''
      });
    }
  }, [salaAEditar]);

  // 3. Manejador de cambios
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // 4. Envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validaciones básicas manuales (opcional, ya que el 'required' de HTML ayuda)
    if (!form.sal_estado || form.sal_estado === "") {
        notificacion("Debe seleccionar un estado para la sala");
        setLoading(false);
        return;
    }

    const token = localStorage.getItem('token');
    const method = salaAEditar ? 'put' : 'post';
    const url = salaAEditar
      ? `${urlApi}salas/${salaAEditar.sal_id}`
      : `${urlApi}salas`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      // Notificación de éxito
      if (notificacion) {
          notificacion(salaAEditar ? 'Sala actualizada correctamente' : 'Sala registrada correctamente', 'success');
      } else {
          alert(salaAEditar ? 'Sala actualizada' : 'Sala registrada');
      }
      
      onGuardar(); // Recargar tabla
      onClose();   // Cerrar modal

    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.error || err.response.data.message || 'Error al guardar');
      } else {
        setError('Ocurrió un error inesperado');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h3>{salaAEditar ? 'Editar Sala' : 'Nueva Sala'}</h3>
      
      {error && <p className="alert alert-danger">{error}</p>}

      <form onSubmit={handleSubmit}>
        
        {/* Nombre de la Sala */}
        <div className="form-group mb-3">
          <label>Nombre de la Sala</label>
          <input 
            type="text" 
            name="sal_nombre" 
            value={form.sal_nombre} 
            onChange={handleChange} 
            required 
            className="form-control"
            placeholder='Ej: Sala A, Auditorio Principal' 
          />
        </div>

        <div className="row">
            {/* Piso */}
            <div className="col-md-6 form-group mb-3">
                <label>Piso</label>
                <input 
                    type="number" 
                    name="sal_piso" 
                    value={form.sal_piso} 
                    onChange={handleChange} 
                    required 
                    className="form-control"
                    placeholder='Ej: 1' 
                />
            </div>

            {/* Tipo */}
            <div className="col-md-6 form-group mb-3">
                <label>Tipo</label>
                <input 
                    type="text" 
                    name="sal_tipo" 
                    value={form.sal_tipo} 
                    onChange={handleChange} 
                    required 
                    className="form-control"
                    placeholder='Ej: Conferencia, Proyección' 
                />
            </div>
        </div>

        <div className="row">
            {/* Capacidad */}
            <div className="col-md-6 form-group mb-3">
                <label>Capacidad (personas)</label>
                <input 
                    type="number" 
                    name="sal_capacidad" 
                    value={form.sal_capacidad} 
                    onChange={handleChange} 
                    required 
                    className="form-control"
                />
            </div>

            {/* Área */}
            <div className="col-md-6 form-group mb-3">
                <label>Área (m²)</label>
                <input 
                    type="number" 
                    step="0.01"
                    name="sal_area" 
                    value={form.sal_area} 
                    onChange={handleChange} 
                    required 
                    className="form-control"
                />
            </div>
        </div>

        {/* Estado (Select) */}
        <div className="form-group mb-3">
          <label>Estado</label>
          <select 
            name="sal_estado" 
            value={form.sal_estado} 
            onChange={handleChange} 
            required 
            className="form-control"
          >
            <option value="">Seleccione...</option>
            <option value="Disponible">Disponible</option>
            <option value="Ocupada">Ocupada</option>
            <option value="Mantenimiento">Mantenimiento</option>
          </select>
        </div>

        <div className="botones-acciones d-flex justify-content-end mt-3">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" onClick={onClose} className="btn btn-secondary ms-2">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

export default FormularioSalas;