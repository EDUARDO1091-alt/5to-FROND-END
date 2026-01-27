import React, { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../services/apirest";
import { validarTexto } from "../../utils/validaciones";

const FormularioEstudiante = ({
  estudianteAEditar,
  onClose,
  onGuardar,
  notificacion,
}) => {
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    fecha_nacimiento: "",
    genero: "",
    correo: "",
    telefono: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (estudianteAEditar) {
      setForm({
        ...estudianteAEditar,
        // Validación segura para la fecha
        fecha_nacimiento: estudianteAEditar.fecha_nacimiento
          ? estudianteAEditar.fecha_nacimiento.split("T")[0]
          : "",
      });
    } else {
      setForm({
        nombre: "",
        apellido: "",
        fecha_nacimiento: "",
        genero: "",
        correo: "",
        telefono: "",
      });
    }
  }, [estudianteAEditar]);

  const validateField = (name, value) => {
    if (name === "nombre" || name === "apellido") {
      if (!/^[A-Za-záéíóúñÁÉÍÓÚÑ\s']*$/.test(value)) {
        return "Solo letras y espacios";
      }
      if (value.trim() === "") return "Campo requerido";
      return "";
    }
    if (name === "telefono") {
      if (value && !/^\d*$/.test(value)) return "Solo números";
      return "";
    }
    if (name === "correo") {
      if (!value) return ""; // permitir vacío
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Correo inválido";
      return "";
    }
    if (name === "fecha_nacimiento") {
      if (!value) return "Campo requerido";
      return "";
    }
    if (name === "genero") {
      if (!value) return "Campo requerido";
      return "";
    }
    return "";
  };

  const validateAll = () => {
    const fields = [
      "nombre",
      "apellido",
      "fecha_nacimiento",
      "genero",
      "correo",
      "telefono",
    ];
    const newErrors = {};
    fields.forEach((f) => {
      const msg = validateField(f, form[f]);
      if (msg) newErrors[f] = msg;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Actualizar errores en tiempo real
    const msg = validateField(name, value);
    setErrors((prev) => {
      const copy = { ...prev };
      if (msg) copy[name] = msg;
      else delete copy[name];
      return copy;
    });

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const msg = validateField(name, value);
    if (msg && typeof notificacion === "function") notificacion(msg);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validación completa antes de enviar
    if (!validateAll()) {
      if (typeof notificacion === "function")
        notificacion("Corrige los errores antes de guardar");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("token");

    // Determinar método y URL
    const method = estudianteAEditar ? "put" : "post";

    // CORRECCIÓN: Se corrigió "esudiantes" por "estudiantes"
    // CORRECCIÓN: Se asegura que estudianteAEditar.id exista
    const url = estudianteAEditar
      ? `${urlApi}estudiantes/${estudianteAEditar.id}`
      : `${urlApi}estudiantes`;

    try {
      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` },
      });

      alert(
        estudianteAEditar ? "Estudiante actualizado" : "Estudiante registrado"
      );
      onGuardar();
      onClose();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(err.response.data.message || "Error al guardar");
      } else {
        setError("Ocurrió un error inesperado de conexión");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h3>{estudianteAEditar ? "Editar Estudiante" : "Nuevo Estudiante"}</h3>

      {error && (
        <div
          className="alert alert-danger"
          style={{ color: "red", marginBottom: "10px" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre:</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            className="form-control"
          />
          {errors.nombre && (
            <div style={{ color: "red", fontSize: "0.9em", marginTop: "4px" }}>
              {errors.nombre}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Apellido:</label>
          <input
            type="text"
            name="apellido"
            value={form.apellido}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            className="form-control"
          />
          {errors.apellido && (
            <div style={{ color: "red", fontSize: "0.9em", marginTop: "4px" }}>
              {errors.apellido}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Fecha Nacimiento:</label>
          <input
            type="date"
            name="fecha_nacimiento"
            value={form.fecha_nacimiento}
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Género:</label>
          <select
            name="genero"
            value={form.genero}
            onChange={handleChange}
            required
            className="form-control"
          >
            <option value="">Seleccione...</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">Otro</option>
          </select>
        </div>

        <div className="form-group">
          <label>Correo:</label>
          <input
            type="email"
            name="correo"
            value={form.correo}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            className="form-control"
          />
          {errors.correo && (
            <div style={{ color: "red", fontSize: "0.9em", marginTop: "4px" }}>
              {errors.correo}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Teléfono:</label>
          <input
            type="text"
            name="telefono"
            value={form.telefono}
            onChange={handleChange}
            onBlur={handleBlur}
            className="form-control"
          />
          {errors.telefono && (
            <div style={{ color: "red", fontSize: "0.9em", marginTop: "4px" }}>
              {errors.telefono}
            </div>
          )}
        </div>

        <div className="botones-accion" style={{ marginTop: "15px" }}>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Guardando..." : "Guardar"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ marginLeft: "10px" }}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioEstudiante;
