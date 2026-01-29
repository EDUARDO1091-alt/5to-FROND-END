import React, { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../services/apirest";
import { soloLetras } from "../../utils/validaciones";

const FormularioCurso = ({
  cursoAEditar,
  onClose,
  onGuardar,
  notificacion,
  abrirModal,
  datoForaneo,
  idForaneo,
}) => {
  // 1. Estado inicial del formulario
  const [form, setForm] = useState({
    id: "",
    nombre: "",
    paralelo: "",
    codigo: "",
    descripcion: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 2. useEffect: Detectar si estamos en modo EDICIÓN
  useEffect(() => {
    if (cursoAEditar) {
      // Si recibimos un Curso, rellenamos el formulario
      setForm({
        ...cursoAEditar,
      });
    } else {
      // Si no hay Curso, limpiamos el formulario (Modo CREAR)
      setForm({
        id: "",
        nombre: "",
        paralelo: "",
        codigo: "",
        descripcion: "",
      });
    }
  }, [cursoAEditar]);

  useEffect(() => {
    // Si idForaneo tiene un valor real (no es vacío ni "0")
    if (idForaneo && idForaneo !== "0") {
      setForm(estadoAnterior => ({
        ...estadoAnterior,
        id: idForaneo // Actualizamos el ID interno del formulario
      }));
    }
  }, [idForaneo]);

  // 3. Manejador de cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value,
    });
    setErrors((prev) => ({
      ...prev,
      [name]: validarCampo(name, value),
    }));
  };

  // 5. Validación del formulario
  const [errors, setErrors] = useState({});

  const validarCampo = (name, value) => {
    if (name === "nombre") {
      if (!value || value.trim() === "") return "El nombre es obligatorio.";
      try {
        soloLetras(value);
      } catch (e) {
        return e.message;
      }
      return null;
    }
    if (name === "paralelo") {
      if (!value || value.trim() === "") return "El paralelo es obligatorio.";
      return null;
    }
    if (name === "codigo") {
      if (!value || value.trim() === "") return "El código es obligatorio.";
      return null;
    }
    if (name === "descripcion") {
      if (!value || value.trim() === "")
        return "La descripción es obligatoria.";
      try {
        soloLetras(value);
      } catch (e) {
        return e.message;
      }
      return null;
    }
    return null;
  };

  const validarTodo = () => {
    const nuevosErrores = {
      nombre: validarCampo("nombre", form.nombre),
      paralelo: validarCampo("paralelo", form.paralelo),
      codigo: validarCampo("codigo", form.codigo),
      descripcion: validarCampo("descripcion", form.descripcion),
    };
    setErrors(nuevosErrores);
    return Object.values(nuevosErrores).some((msg) => !!msg);
  };

  // 4. Envío del formulario (Create o Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validar el formulario antes de enviar
    setError("");
    setLoading(true);

    if (validarTodo()) {
      setError("Por favor, corrija los campos marcados.");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("token");

    // Determinar si es POST (crear) o PUT (editar)
    const method = cursoAEditar ? "put" : "post";
    // Si editamos, agregamos el ID a la URL. Si creamos, usamos la URL base.
    const url = cursoAEditar
      ? urlApi + `cursos/${cursoAEditar.id}`
      : urlApi + `cursos`;

    try {
      // Validar el formulario antes de enviar
      soloLetras(form.nombre);
      soloLetras(form.descripcion);

      await axios({
        method: method,
        url: url,
        data: form,
        headers: { Authorization: `Bearer ${token}` },
      });

      // Add success notification using the notificacion prop when form submission is successful

      // Si todo sale bien:
      if (cursoAEditar) {
        notificacion("Curso actualizado correctamente");
      } else {
        notificacion("Curso registrado correctamente");
      }

      onGuardar(); // Llamamos a la función del padre para recargar la tabla
      onClose(); // Cerramos el modal
    } catch (err) {
      // Manejo de errores (ej: Cédula duplicada 409, Error servidor 500)
      if (err.response && err.response.data) {
        setError(err.response.data.message || "Error al guardar");
      } else if (err.message && !err.response) {
        setError(err.message);
      } else {
        setError("Ocurrió un error inesperado");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h3>{cursoAEditar ? "Editar Curso" : "Nuevo Curso"}</h3>

      {error && <p className="alert alert-danger">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre:</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            onBlur={(e) => {
              const { name, value } = e.target;
              setErrors((prev) => ({
                ...prev,
                [name]: validarCampo(name, value),
              }));
            }}
            required
            className={`form-control ${errors.nombre ? "is-invalid" : ""}`}
          />
          {errors.nombre && (
            <div className="invalid-feedback">{errors.nombre}</div>
          )}
        </div>

        <div className="form-group">
          <label>Paralelo:</label>
          <input
            type="text"
            name="paralelo"
            value={form.paralelo}
            onChange={handleChange}
            onBlur={(e) => {
              const { name, value } = e.target;
              setErrors((prev) => ({
                ...prev,
                [name]: validarCampo(name, value),
              }));
            }}
            required
            className={`form-control ${errors.paralelo ? "is-invalid" : ""}`}
          />
          {errors.paralelo && (
            <div className="invalid-feedback">{errors.paralelo}</div>
          )}
        </div>

        <div className="form-group">
          <label>Codigo:</label>
          <input
            type="text"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            onBlur={(e) => {
              const { name, value } = e.target;
              setErrors((prev) => ({
                ...prev,
                [name]: validarCampo(name, value),
              }));
            }}
            className={`form-control ${errors.codigo ? "is-invalid" : ""}`}
          />
          {errors.codigo && (
            <div className="invalid-feedback">{errors.codigo}</div>
          )}
        </div>

        <div className="form-group">
          <label>Descripcion:</label>
          <input
            type="text"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            onBlur={(e) => {
              const { name, value } = e.target;
              setErrors((prev) => ({
                ...prev,
                [name]: validarCampo(name, value),
              }));
            }}
            required
            className={`form-control ${errors.descripcion ? "is-invalid" : ""}`}
          />
          {errors.descripcion && (
            <div className="invalid-feedback">{errors.descripcion}</div>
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

export default FormularioCurso;
