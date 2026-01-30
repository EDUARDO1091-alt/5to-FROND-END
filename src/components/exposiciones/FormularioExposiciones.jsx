import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select"; // <--- IMPORTANTE
import { urlApi } from "../../services/apirest";

const FormularioExposiciones = ({ exposicionAEditar, onClose, onGuardar, notificacion }) => {
  const [form, setForm] = useState({
    exp_id: "",
    exp_nombre: "",
    exp_fecha_inicio: "",
    exp_fecha_fin: "",
    exp_tema: "",
    sal_id: "",
    exp_descripcion: ""
  });

  const [salasOptions, setSalasOptions] = useState([]); // Opciones para el select
  const [error, setError] = useState("");

  useEffect(() => {
    cargarSalas();

    if (exposicionAEditar) {
      setForm({
        ...exposicionAEditar,
        exp_fecha_inicio: exposicionAEditar.exp_fecha_inicio ? exposicionAEditar.exp_fecha_inicio.split('T')[0] : "",
        exp_fecha_fin: exposicionAEditar.exp_fecha_fin ? exposicionAEditar.exp_fecha_fin.split('T')[0] : ""
      });
    } else {
      setForm({
        exp_id: "",
        exp_nombre: "",
        exp_fecha_inicio: "",
        exp_fecha_fin: "",
        exp_tema: "",
        sal_id: "",
        exp_descripcion: ""
      });
    }
  }, [exposicionAEditar]);

  const cargarSalas = async () => {
    const token = localStorage.getItem("token");
    try {
        const response = await axios.get(`${urlApi}salas?limit=100`, { 
            headers: { Authorization: `Bearer ${token}` } 
        });
        const data = response.data.data || response.data;
        
        // Transformar para React-Select
        const opciones = data.map(sala => ({
            value: sala.sal_id,
            label: `${sala.sal_nombre} (Cap: ${sala.sal_capacidad})`
        }));
        
        setSalasOptions(opciones);
    } catch (err) {
        console.error("Error al cargar salas", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Manejador para el Select de Salas
  const handleSelectChange = (selectedOption) => {
    setForm({ ...form, sal_id: selectedOption ? selectedOption.value : "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.sal_id) {
        setError("Por favor, selecciona una Sala para la exposición.");
        return;
    }

    const token = localStorage.getItem("token");
    const method = exposicionAEditar ? "put" : "post";
    const url = exposicionAEditar
      ? `${urlApi}exposiciones/${exposicionAEditar.exp_id}`
      : `${urlApi}exposiciones`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (notificacion) {
        notificacion(
            exposicionAEditar ? "Exposición actualizada correctamente" : "Exposición creada con éxito",
            "success"
        );
      }
      onGuardar();
      onClose();

    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar la exposición";
      setError(msg);
    }
  };

  const customStyles = {
    control: (provided) => ({
      ...provided,
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      padding: '2px',
      '&:hover': { border: '1px solid #6366f1' }
    })
  };

  return (
    <div className="formulario-container">
      <h3>{exposicionAEditar ? "Editar Exposición" : "Nueva Exposición"}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
            <label className="form-label">Nombre de la Exposición *</label>
            <input type="text" name="exp_nombre" value={form.exp_nombre} onChange={handleChange} className="form-control" required />
        </div>

        <div className="mb-3">
            <label className="form-label">Sala Asignada *</label>
            {/* SELECT CON BÚSQUEDA */}
            <Select
                options={salasOptions}
                onChange={handleSelectChange}
                value={salasOptions.find(op => op.value === form.sal_id)}
                placeholder="Busca una sala..."
                styles={customStyles}
                required
            />
        </div>

        <div className="mb-3">
            <label className="form-label">Tema Principal</label>
            <input type="text" name="exp_tema" value={form.exp_tema} onChange={handleChange} className="form-control" />
        </div>

        <div className="row">
            <div className="col-md-6 mb-3">
                <label className="form-label">Fecha Inicio *</label>
                <input type="date" name="exp_fecha_inicio" value={form.exp_fecha_inicio} onChange={handleChange} className="form-control" required />
            </div>
            <div className="col-md-6 mb-3">
                <label className="form-label">Fecha Fin *</label>
                <input type="date" name="exp_fecha_fin" value={form.exp_fecha_fin} onChange={handleChange} className="form-control" required />
            </div>
        </div>

        <div className="mb-3">
            <label className="form-label">Descripción</label>
            <textarea name="exp_descripcion" value={form.exp_descripcion} onChange={handleChange} className="form-control" rows="3"></textarea>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-3">
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  );
};

export default FormularioExposiciones;