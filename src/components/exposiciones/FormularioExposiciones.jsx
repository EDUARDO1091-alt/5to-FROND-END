import React, { useState, useEffect } from "react";
import axios from "axios";
import { urlApi } from "../../services/apirest";
import {
  validacionTexto,
  validacionID,
  validacionFechaInicio,
  validacionFechaFin
} from "../../utils/validaciones";


/* 🔹 Formatear ISO → yyyy-MM-dd */
const formatearFecha = (fecha) => (fecha ? fecha.split("T")[0] : "");

const FormularioExposiciones = ({ exposicionAEditar, onClose, onGuardar }) => {

  const [form, setForm] = useState({
    exp_nombre: "",
    exp_fecha_inicio: "",
    exp_fecha_fin: "",
    exp_tema: "",
    sal_id: "",
    exp_descripcion: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (exposicionAEditar) {
      setForm({
        exp_nombre: exposicionAEditar.exp_nombre || "",
        exp_fecha_inicio: formatearFecha(exposicionAEditar.exp_fecha_inicio),
        exp_fecha_fin: formatearFecha(exposicionAEditar.exp_fecha_fin),
        exp_tema: exposicionAEditar.exp_tema || "",
        sal_id: exposicionAEditar.sal_id || "",
        exp_descripcion: exposicionAEditar.exp_descripcion || ""
      });
    }
  }, [exposicionAEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validacionTexto(form.exp_nombre)) {
      window.notificacion("Nombre de la exposición no válido", "danger");
      return;
    } 
    if (!validacionFechaFin(form.exp_fecha_inicio, form.exp_fecha_fin)) {
      window.notificacion("La fecha de fin no puede ser menor a la de inicio", "danger");
      return;
    }
    if (!validacionTexto(form.exp_tema)) {
      window.notificacion("Nombre del tema de la exposición no es válido", "danger");
      return;
    }
    
    if (!validacionID(form.sal_id)) {
      window.notificacion("ID de sala inválido", "danger");
      return;
    }

    if (!validacionTexto(form.exp_descripcion)) {
      window.notificacion("Descripción de la exposición no es válido", "danger");
      return;
    }
    

    setLoading(true);

    const token = localStorage.getItem("token");

    const method = exposicionAEditar ? "put" : "post";
    const url = exposicionAEditar
      ? `${urlApi}exposiciones/${exposicionAEditar.exp_id}`
      : `${urlApi}exposiciones`;

    try {
      await axios({
        method,
        url,
        data: {
          ...form,
          sal_id: Number(form.sal_id)
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      alert(
        exposicionAEditar
          ? "Exposición actualizada correctamente"
          : "Exposición registrada correctamente"
      );

      onGuardar();
      onClose();

    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="formulario-container">
      <h4 className="text-center mb-3">
        {exposicionAEditar ? "Editar Exposición" : "Nueva Exposición"}
      </h4>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="exp_nombre"
          value={form.exp_nombre}
          onChange={handleChange}
          className="form-control mb-2"
          placeholder="Nombre"
          required
        />

        <input
          type="date"
          name="exp_fecha_inicio"
          value={form.exp_fecha_inicio}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        <input
          type="date"
          name="exp_fecha_fin"
          value={form.exp_fecha_fin}
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        <input
          type="text"
          name="exp_tema"
          value={form.exp_tema}
          onChange={handleChange}
          className="form-control mb-2"
          placeholder="Tema"
        />

        <input
          type="number"
          name="sal_id"
          value={form.sal_id}
          onChange={handleChange}
          className="form-control mb-2"
          placeholder="ID Sala"
          required
        />

        <textarea
          name="exp_descripcion"
          value={form.exp_descripcion}
          onChange={handleChange}
          className="form-control mb-3"
          rows="3"
          placeholder="Descripción"
        />

        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioExposiciones;
