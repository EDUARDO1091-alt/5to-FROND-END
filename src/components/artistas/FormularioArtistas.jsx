import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../services/apirest';
import { SoloLetras, SoloNumeros, ValidarTextoLargo } from '../../utils/validaciones';

const FormularioArtistas = ({ ArtistaAEditar, onClose, onGuardar, notificacion }) => {
  
  // 1. Estado inicial del formulario con los campos de la tabla 'artistas'
  const [form, setForm] = useState({
    usu_id: '',
    art_nombre: '',
    art_biografia: '',
    art_pais: '',
    art_estilo: '',
    art_fecha_nacimiento: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2. useEffect: Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (ArtistaAEditar) {
      setForm({
        ...ArtistaAEditar,
        // Aseguramos que la fecha tenga el formato correcto para el input date (YYYY-MM-DD)
        art_fecha_nacimiento: ArtistaAEditar.art_fecha_nacimiento ? ArtistaAEditar.art_fecha_nacimiento.split('T')[0] : ''
      });
    } else {
      setForm({
        usu_id: '', 
        art_nombre: '', 
        art_biografia: '', 
        art_pais: '', 
        art_estilo: '', 
        art_fecha_nacimiento: ''
      });
    }
  }, [ArtistaAEditar]);

  // 3. Manejador de cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  // 4. Envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Aplicación de validaciones según el tipo de dato
    // Validaciones detalladas por campo
    if (!ArtistaAEditar && form.usu_id) {
        const errorId = SoloNumeros(form.usu_id);
        if (errorId) {
            notificacion(`ID Usuario: ${errorId}`);
            setLoading(false);
            return;
        }
    }

    const errorNombre = SoloLetras(form.art_nombre);
    if (errorNombre) {
        notificacion(`Nombre: ${errorNombre}`);
        setLoading(false);
        return;
    }

    const errorPais = SoloLetras(form.art_pais);
    if (errorPais) {
        notificacion(`País: ${errorPais}`);
        setLoading(false);
        return;
    }

    if (form.art_estilo) {
        // Validación opcional o laxa para estilo
        const errorEstilo = SoloLetras(form.art_estilo);
        if (errorEstilo) {
            notificacion(`Estilo: ${errorEstilo}`);
            setLoading(false);
            return;
        }
    }

    const errorBio = ValidarTextoLargo(form.art_biografia);
    if (errorBio) {
        notificacion(`Biografía: ${errorBio}`);
        setLoading(false);
        return;
    }

    const token = localStorage.getItem('token');
    const method = ArtistaAEditar ? 'put' : 'post';
    const url = ArtistaAEditar 
      ? `${API_URL}artistas/${ArtistaAEditar.art_id}` 
      : `${API_URL}artistas`;
        
    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` }
      });

      alert(ArtistaAEditar ? 'Perfil de artista actualizado' : 'Artista registrado exitosamente');
      onGuardar(); 
      onClose();   

    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.error || 'Error al procesar la solicitud');
      } else {
        setError('Error de conexión con el servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h3>{ArtistaAEditar ? 'Editar Perfil de Artista' : 'Registrar Nuevo Artista'}</h3>
      
      {error && <p className="alert alert-danger">{error}</p>}

      <form onSubmit={handleSubmit}>
        {!ArtistaAEditar && (
          <div className="form-group">
            <label>ID de Usuario (Cuenta asociada):</label>
            <input 
              type="number" name="usu_id" value={form.usu_id} onChange={handleChange} 
              required className="form-control"
            />
          </div>
        )}

        <div className="form-group">
          <label>Nombre Artístico:</label>
          <input 
            type="text" name="art_nombre" value={form.art_nombre} onChange={handleChange} 
            required className="form-control"
          />
        </div>

        <div className="form-group">
          <label>País de Origen:</label>
          <input 
            type="text" name="art_pais" value={form.art_pais} onChange={handleChange} 
            required className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Estilo Predominante:</label>
          <input 
            type="text" name="art_estilo" value={form.art_estilo} onChange={handleChange} 
            placeholder="Ej: Realismo, Abstracto..." className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Fecha de Nacimiento:</label>
          <input 
            type="date" name="art_fecha_nacimiento" value={form.art_fecha_nacimiento} onChange={handleChange} 
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Biografía:</label>
          <textarea 
            name="art_biografia" value={form.art_biografia} onChange={handleChange} 
            required className="form-control" rows="4"
            placeholder="Escribe una breve reseña del artista..."
          />
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="submit" disabled={loading} className="btn btn-primary px-4">
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioArtistas;