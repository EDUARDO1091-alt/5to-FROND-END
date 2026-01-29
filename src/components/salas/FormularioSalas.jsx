import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { urlApi } from '../../services/apirest';
import { SoloLetras, SoloNumeros } from '../../utils/validaciones';

const FormularioSalas = ({ SalasAEditar, onClose, onGuardar, notificacion }) => {
  
  // 1. Estado inicial del formulario
  const [form, setForm] = useState({
    sal_id: '',
    sal_nombre: '',
    sal_piso: '',
    sal_tipo: '',
    sal_capacidad: '',
    sal_area: '',
    sal_estado: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2. useEffect: Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (SalasAEditar) {
      // Si recibimos un cliente, rellenamos el formulario
      setForm({
        ...SalasAEditar,
      });
    } else {
      // Si no hay cliente, limpiamos el formulario (Modo CREAR)
      setForm({
        sal_id: '', sal_nombre: '', sal_piso: '', sal_tipo: '', sal_capacidad: '', sal_area: '', sal_estado: ''
      });
    }
  }, [SalasAEditar]);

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

    // --- VALIDACIONES ---
    if (!SoloLetras(form.sal_nombre)) {
      setError('Error: El Nombre solo debe contener letras. Por favor ingrese datos correctos.');
      return;
    }
    if (!SoloNumeros(form.sal_piso)) {
      setError('Error: El campo Piso solo debe contener números. Por favor ingrese datos correctos.');
      return;
    }
    if (!SoloLetras(form.sal_tipo)) {
      setError('Error: El campo Tipo solo debe contener letras. Por favor ingrese datos correctos.');
      return;
    }
    if (!SoloNumeros(form.sal_capacidad)) {
      setError('Error: La Capacidad solo debe contener números enteros. Por favor ingrese datos correctos.');
      return;
    }
    // Validación simple para area (permite decimales)
    if (isNaN(form.sal_area) || form.sal_area < 0) {
      setError('Error: El Área debe ser un número válido. Por favor ingrese datos correctos.');
      return;
    }

    setLoading(true);
   
    const token = localStorage.getItem('token');
    
    // Determinar si es POST (crear) o PUT (editar)
    const method = SalasAEditar ? 'put' : 'post';
    
    // Construcción de URL usando urlApi y el ID correcto (sal_id)
    const url = SalasAEditar 
        ? `${urlApi}salas/${SalasAEditar.sal_id}`
        : `${urlApi}salas`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      // Si todo sale bien:
      if (notificacion) notificacion(SalasAEditar ? 'Sala actualizada' : 'Sala creada', 'success');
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
    <div className="p-2">
      {error && <div className="alert alert-danger mb-3 small">{error}</div>}

      <form onSubmit={handleSubmit}>
        
        <div className="mb-3">
          <label className="form-label fw-bold small text-muted text-uppercase mb-1">Nombre</label>
          <input 
            type="text" name="sal_nombre" value={form.sal_nombre} onChange={handleChange} 
            required 
            className="form-control"
            placeholder="Ej: Sala de Juntas"
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold small text-muted text-uppercase mb-1">Piso</label>
          <input 
            type="text" name="sal_piso" value={form.sal_piso} onChange={handleChange} 
            required 
            className="form-control"
            placeholder="Ej: 1"
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-bold small text-muted text-uppercase mb-1">Tipo</label>
          <input 
            type="text" name="sal_tipo" value={form.sal_tipo} onChange={handleChange} 
            required 
            className="form-control"
            placeholder="Ej: Reuniones"
          />
        </div>

        <div className="row">
            <div className="col-md-6 mb-3">
                <label className="form-label fw-bold small text-muted text-uppercase mb-1">Capacidad</label>
                <input 
                    type="text" name="sal_capacidad" value={form.sal_capacidad} onChange={handleChange} 
                    required 
                    className="form-control"
                    placeholder="Ej: 10"
                />
            </div>
            <div className="col-md-6 mb-3">
                <label className="form-label fw-bold small text-muted text-uppercase mb-1">Area</label>
                <input 
                    type="text" name="sal_area" value={form.sal_area} onChange={handleChange} 
                    className="form-control"
                    placeholder="Ej: 20"
                />
            </div>
        </div>

        <div className="mb-4">
          <label className="form-label fw-bold small text-muted text-uppercase mb-1">Estado</label>
          <select 
            name="sal_estado" value={form.sal_estado} onChange={handleChange} 
            required 
            className="form-select"
          >
            <option value="">Seleccione...</option>
            <option value="Disponible">Disponible</option>
            <option value="Ocupada">Ocupada</option>
            <option value="Mantenimiento">Mantenimiento</option>
          </select>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
          <button type="button" onClick={onClose} className="btn btn-light text-muted px-4">
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary px-4">
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioSalas;