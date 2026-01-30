import React, { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../services/apirest";

const FormularioUsuarios = ({
  usuarioAEditar,
  onClose,
  onGuardar,
  notificacion
}) => {
  const [form, setForm] = useState({
    usu_id: "",
    usu_usuario: "",
    usu_nombre: "",
    usu_correo: "",
    usu_contrasena: "",
    usu_rol: "Invitado" // Valor por defecto importante
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (usuarioAEditar) {
      setForm({
        ...usuarioAEditar,
        usu_contrasena: "" // Limpiamos contraseña al editar para no sobreescribirla accidentalmente
      });
    } else {
      setForm({
        usu_id: "",
        usu_usuario: "",
        usu_nombre: "",
        usu_correo: "",
        usu_contrasena: "",
        usu_rol: "Invitado"
      });
    }
  }, [usuarioAEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validar contraseña solo si es nuevo usuario
    if (!usuarioAEditar && !form.usu_contrasena) {
        setError("La contraseña es obligatoria para nuevos usuarios");
        return;
    }

    const token = localStorage.getItem("token");
    const method = usuarioAEditar ? "put" : "post";
    const url = usuarioAEditar
      ? `${urlApi}usuarios/${usuarioAEditar.usu_id}`
      : `${urlApi}usuarios`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (notificacion) {
        notificacion(
          usuarioAEditar ? "Usuario actualizado" : "Usuario creado con éxito",
          "success"
        );
      }
      
      onGuardar(); // Recargar tabla
      onClose();   // Cerrar modal
      
    } catch (err) {
      const msg = err.response?.data?.error || "Error al guardar";
      setError(msg);
    }
  };

  return (
    <div className="formulario-container">
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Usuario (Login) *</label>
          <input
            type="text"
            name="usu_usuario"
            value={form.usu_usuario}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Nombre Completo *</label>
          <input
            type="text"
            name="usu_nombre"
            value={form.usu_nombre}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Correo Electrónico *</label>
          <input
            type="email"
            name="usu_correo"
            value={form.usu_correo}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">
            {usuarioAEditar ? "Nueva Contraseña (Dejar vacío para mantener)" : "Contraseña *"}
          </label>
          <input
            type="password"
            name="usu_contrasena"
            value={form.usu_contrasena}
            onChange={handleChange}
            className="form-control"
            placeholder={usuarioAEditar ? "********" : ""}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Rol *</label>
          <select
            name="usu_rol"
            value={form.usu_rol}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="Invitado">Invitado</option>
            <option value="Artista">Artista</option>
            <option value="Admin">Admin</option>
          </select>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioUsuarios;