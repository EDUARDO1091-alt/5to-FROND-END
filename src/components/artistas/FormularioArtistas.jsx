import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select"; // <--- IMPORTANTE
import { urlApi } from "../../services/apirest";

const FormularioArtistas = ({ artistaAEditar, onClose, onGuardar, notificacion }) => {
  const [form, setForm] = useState({
    art_id: "",
    usu_id: "",
    art_nombre: "",
    art_pais: "",
    art_estilo: "",
    art_biografia: "",
    art_fecha_nacimiento: ""
  });

  const [usuariosOptions, setUsuariosOptions] = useState([]); // Lista para el select
  const [error, setError] = useState("");

  useEffect(() => {
    cargarUsuarios(); // Cargar la lista de usuarios al iniciar

    if (artistaAEditar) {
      setForm({
        ...artistaAEditar,
        art_fecha_nacimiento: artistaAEditar.art_fecha_nacimiento 
            ? artistaAEditar.art_fecha_nacimiento.split('T')[0] 
            : ""
      });
    } else {
      setForm({
        art_id: "",
        usu_id: "",
        art_nombre: "",
        art_pais: "",
        art_estilo: "",
        art_biografia: "",
        art_fecha_nacimiento: ""
      });
    }
  }, [artistaAEditar]);

  // Función para traer usuarios y convertirlos al formato de React-Select
  const cargarUsuarios = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(`${urlApi}usuarios?limit=100`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const listaUsuarios = response.data.data || response.data;
      
      // Transformamos los datos para que el Select los entienda: { value: ID, label: NOMBRE }
      const opciones = listaUsuarios.map(u => ({
        value: u.usu_id,
        label: `${u.usu_nombre} (Usuario: ${u.usu_usuario})`
      }));
      
      setUsuariosOptions(opciones);
    } catch (err) {
      console.error("Error al cargar usuarios", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Manejador especial para el Select
  const handleSelectChange = (selectedOption) => {
    setForm({ ...form, usu_id: selectedOption ? selectedOption.value : "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.usu_id || !form.art_nombre) {
        setError("El Usuario y el Nombre Artístico son obligatorios");
        return;
    }

    const token = localStorage.getItem("token");
    const method = artistaAEditar ? "put" : "post";
    const url = artistaAEditar
      ? `${urlApi}artistas/${artistaAEditar.art_id}`
      : `${urlApi}artistas`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (notificacion) {
        notificacion(
            artistaAEditar ? "Artista actualizado correctamente" : "Artista registrado correctamente",
            "success"
        );
      }
      onGuardar();
      onClose();

    } catch (err) {
      const msg = err.response?.data?.error || "Ocurrió un error al guardar";
      setError(msg);
    }
  };

  // Estilos personalizados para que combine con tu diseño
  const customStyles = {
    control: (provided) => ({
      ...provided,
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      padding: '2px',
      boxShadow: 'none',
      '&:hover': { border: '1px solid #6366f1' }
    })
  };

  return (
    <div className="formulario-container">
      <h3>{artistaAEditar ? "Editar Artista" : "Nuevo Artista"}</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
            <label className="form-label">Seleccionar Usuario (Vinculación) *</label>
            {/* COMPONENTE SELECT BUSCABLE */}
            <Select
                options={usuariosOptions}
                onChange={handleSelectChange}
                value={usuariosOptions.find(op => op.value === form.usu_id)}
                placeholder="Escribe para buscar usuario..."
                styles={customStyles}
                required
            />
            <small className="text-muted">Busca por nombre o usuario.</small>
        </div>

        <div className="mb-3">
            <label className="form-label">Nombre Artístico *</label>
            <input type="text" name="art_nombre" value={form.art_nombre} onChange={handleChange} className="form-control" required />
        </div>

        <div className="row">
            <div className="col-md-6 mb-3">
                <label className="form-label">País</label>
                <input type="text" name="art_pais" value={form.art_pais} onChange={handleChange} className="form-control" />
            </div>
            <div className="col-md-6 mb-3">
                <label className="form-label">Estilo</label>
                <input type="text" name="art_estilo" value={form.art_estilo} onChange={handleChange} className="form-control" />
            </div>
        </div>

        <div className="mb-3">
            <label className="form-label">Fecha de Nacimiento</label>
            <input type="date" name="art_fecha_nacimiento" value={form.art_fecha_nacimiento} onChange={handleChange} className="form-control" />
        </div>

        <div className="mb-3">
            <label className="form-label">Biografía</label>
            <textarea name="art_biografia" value={form.art_biografia} onChange={handleChange} className="form-control" rows="3"></textarea>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-3">
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  );
};

export default FormularioArtistas;