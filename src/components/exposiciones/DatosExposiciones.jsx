import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioExposiciones from "./FormularioExposiciones";
import { confirm } from "../../utils/Confirmation";

class DatosExposiciones extends React.Component {
  state = {
    exposiciones: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    exposicionSeleccionada: null,
  };

  componentDidMount() {
    this.cargarDatos();
  }

  mostrarModalNuevo = () => {
    this.setState({ mostrarModal: true, exposicionSeleccionada: null });
  };

  // Función para abrir el modal en modo EDICIÓN
  mostrarModalEditar = (exposicion) => {
    this.setState({ mostrarModal: true, exposicionSeleccionada: exposicion });
  };

  cerrarModal = () => {
    this.setState({ mostrarModal: false, exposicionSeleccionada: null });
  };

  alGuardar = () => {
    this.cargarDatos();
    this.cerrarModal();
  };

  cargarDatos = () => {
    let url = `${urlApi}exposiciones?page=${this.state.paginaActual}&limit=${this.state.limite}&cadena=${this.state.busqueda}`;
    axios.get(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
      .then((response) => {
        const data = response.data.data || response.data;
        const total = response.data.totalPages || 1;
        this.setState({ exposiciones: data, totalPaginas: total });
      })
      .catch((error) => console.error(error));
  };

  eliminar = async (id, nombre) => {
    const { notificacion } = this.props;
    if (await confirm(`¿Estás seguro de eliminar la exposición "${nombre}"?`)) {
      let url = `${urlApi}exposiciones/${id}`;
      axios.delete(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
        .then(() => {
          if (notificacion) notificacion("Exposición eliminada correctamente", "success");
          this.cargarDatos();
        })
        .catch((error) => {
            const msg = error.response?.data?.error || "Error al eliminar";
            if(notificacion) notificacion(msg, "error");
        });
    }
  };

  buscarTexto = (e) => {
    if (e.charCode === 13) {
      this.setState({ paginaActual: 1, busqueda: e.target.value }, () => this.cargarDatos());
    }
  };

  registros = () => {
    return this.state.exposiciones.map((exp, index) => (
      <tr key={index}>
        <th scope="row">{exp.exp_id}</th>
        <td>{exp.exp_nombre}</td>
        <td>{exp.exp_tema}</td>
        
        {/* Fechas formateadas correctamente */}
        <td>{exp.exp_fecha_inicio ? exp.exp_fecha_inicio.split('T')[0] : ''}</td>
        <td>{exp.exp_fecha_fin ? exp.exp_fecha_fin.split('T')[0] : ''}</td>
        
        <td>{exp.sal_id}</td>
        
        <td>
          <div className="d-flex gap-2">
            {/* Botón EDITAR corregido */}
            <button className="btn btn-sm" style={{ background: 'transparent', border: 'none' }}
                onClick={() => this.mostrarModalEditar(exp)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            {/* Botón ELIMINAR */}
            <button className="btn btn-sm" style={{ background: 'transparent', border: 'none', color: 'red' }}
                onClick={() => this.eliminar(exp.exp_id, exp.exp_nombre)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            </button>
          </div>
        </td>
      </tr>
    ));
  };

  modalStyle = {
    Overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
    Content: { backgroundColor: "white", padding: "20px", borderRadius: "8px", width: "800px", maxWidth: "90%", maxHeight: "90vh", overflowY: "auto" }
  };

  render() {
    return (
      <div className="container mt-4">
        <h1 className="mb-4">Lista de Exposiciones</h1>
        <div className="table-responsive">
          <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
            <div className="search-wrapper">
                <i className="bi bi-search search-icon"></i>
                <input type="text" className="search-input" placeholder="Buscar exposición..." onKeyPress={this.buscarTexto} onChange={(e) => this.setState({busqueda: e.target.value})} />
            </div>
            <button className="btn btn-primary btn-nuevo" onClick={this.mostrarModalNuevo}>
                <i className="bi bi-plus-circle me-2"></i> Nuevo
            </button>
          </div>

          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Exposición</th>
                <th>Tema</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Sala (ID)</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>{this.registros()}</tbody>
          </table>
        </div>

        {this.state.mostrarModal && (
          <div className="modal-overlay" style={this.modalStyle.Overlay}>
            <div className="modal-content" style={this.modalStyle.Content}>
              <FormularioExposiciones
                exposicionAEditar={this.state.exposicionSeleccionada}
                onClose={this.cerrarModal}
                onGuardar={this.alGuardar}
                notificacion={this.props.notificacion}
              />
            </div>
          </div>
        )}
      </div>
    );
  }
}

function Contenedor(props) {
    let navigate = useNavigate();
    return <DatosExposiciones {...props} navigate={navigate} />;
}
export default Contenedor;