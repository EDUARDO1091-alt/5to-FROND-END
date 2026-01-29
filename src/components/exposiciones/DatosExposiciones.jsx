import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.css";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioExposiciones from "./FormularioExposiciones";
import { confirm } from "../Confirmation";

class DatosExposiciones extends React.Component {
  state = {
    registros: [],
    pagina_actual: 1,
    cadena_busqueda: "",
    token: localStorage.getItem("token"),
    total_paginas: 0,
    mostrarModal: false,
    exposicionSeleccionada: null
  };

  componentDidMount() {
    this.cargarDatos();
  }

  cargarDatos = () => {
    const url = `${urlApi}exposiciones?page=${this.state.pagina_actual}&cadena=${this.state.cadena_busqueda}`;

    axios.get(url, {
      headers: { Authorization: `Bearer ${this.state.token}` }
    }).then(response => {
      this.setState({
        registros: response.data.data,
        total_paginas: response.data.totalPages
      });
    });
  };

  paginaSiguiente = () => {
    if (this.state.pagina_actual < this.state.total_paginas) {
      this.setState(
        { pagina_actual: this.state.pagina_actual + 1 },
        this.cargarDatos
      );
    }
  };

  paginaAnterior = () => {
    if (this.state.pagina_actual > 1) {
      this.setState(
        { pagina_actual: this.state.pagina_actual - 1 },
        this.cargarDatos
      );
    }
  };

  buscarTexto = e => {
    if (e.charCode === 13) {
      this.setState(
        { pagina_actual: 1, cadena_busqueda: e.target.value },
        this.cargarDatos
      );
    }
  };

  mostrarModalNuevo = () => {
    this.setState({ mostrarModal: true, exposicionSeleccionada: null });
  };

  mostrarModalEditar = exposicion => {
    this.setState({ mostrarModal: true, exposicionSeleccionada: exposicion });
  };

  cerrarModal = () => {
    this.setState({ mostrarModal: false });
  };

  alGuardar = () => {
    this.cargarDatos();
    this.cerrarModal();
  };

  eliminar = async (id, nombre) => {
    const ok = await confirm(
      `¿Desea eliminar la exposición "${nombre}"?`,
      "Eliminar",
      "Cancelar",
      { title: "Eliminar exposición" }
    );

    if (!ok) return;

    axios.delete(`${urlApi}exposiciones/${id}`, {
      headers: { Authorization: `Bearer ${this.state.token}` }
    }).then(() => {
      this.cargarDatos();
    });
  };

  render() {
    return (
      <div className="col-10 position-absolute top-0 start-50 translate-middle-x">
        <h1 className="text-center mb-4">DATOS DE EXPOSICIONES</h1>

        <div className="d-flex justify-content-center gap-2 mb-4">
          <Button variant="danger" onClick={this.mostrarModalNuevo}>
            Nuevo Registro
          </Button>

          <input
            type="text"
            placeholder="Buscar..."
            onKeyPress={this.buscarTexto}
            onChange={e => this.setState({ cadena_busqueda: e.target.value })}
            style={{ width: "400px" }}
          />

          <Button variant="secondary" onClick={() => this.props.navigate("/")}>
            Volver
          </Button>
        </div>

        <table className="table table-bordered table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Inicio</th>
              <th>Fin</th>
              <th>Tema</th>
              <th>Sala</th>
              <th>Descripción</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {this.state.registros.map(exp => (
              <tr key={exp.exp_id}>
                <td>{exp.exp_id}</td>
                <td>{exp.exp_nombre}</td>
                <td>{exp.exp_fecha_inicio}</td>
                <td>{exp.exp_fecha_fin}</td>
                <td>{exp.exp_tema}</td>
                <td>{exp.sal_id}</td>
                <td>{exp.exp_descripcion}</td>

                <td className="text-center">
                  {/* EDITAR */}
                  <svg
                    onClick={() => this.mostrarModalEditar(exp)}
                    style={{ cursor: "pointer", marginRight: "12px" }}
                    xmlns="http://www.w3.org/2000/svg"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#007aff"
                    strokeWidth="1.5"
                  >
                    <path d="M4 20h4l10.5-10.5a2.828 2.828 0 1 0-4-4L4 16v4" />
                  </svg>

                  {/* ELIMINAR */}
                  <svg
                      onClick={() => this.eliminar(exp.exp_id, exp.exp_nombre)}
                      style={{ marginRight: "5px", cursor: "pointer" }}
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ff3b30"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 7l16 0" />
                      <path d="M10 11l0 6" />
                      <path d="M14 11l0 6" />
                      <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                      <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                    </svg>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="d-flex justify-content-center align-items-center gap-2">
          <Button onClick={this.paginaAnterior}>Anterior</Button>
          <input
            readOnly
            value={`${this.state.pagina_actual} de ${this.state.total_paginas}`}
            style={{ width: "120px", textAlign: "center" }}
          />
          <Button onClick={this.paginaSiguiente}>Siguiente</Button>
        </div>

        {this.state.mostrarModal && (
          <div style={modalStyles.overlay}>
            <div style={modalStyles.content}>
              <FormularioExposiciones
                exposicionAEditar={this.state.exposicionSeleccionada}
                onClose={this.cerrarModal}
                onGuardar={this.alGuardar}
              />
            </div>
          </div>
        )}
      </div>
    );
  }
}

const modalStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "#000000aa",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
  },
  content: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "8px",
    width: "600px"
  }
};

function ContenedorNavegacion(props) {
  const navigate = useNavigate();
  return <DatosExposiciones {...props} navigate={navigate} />;
}

export default ContenedorNavegacion;


