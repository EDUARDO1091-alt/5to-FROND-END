import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioArtistas from "./FormularioArtistas";
import { confirm } from "../../utils/Confirmation";

class DatosArtistas extends React.Component {
  state = {
    artistas: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    artistaSeleccionado: null,
  };

  componentDidMount() {
    this.cargarDatos();
  }

  mostrarModalNuevo = () => {
    this.setState({ mostrarModal: true, artistaSeleccionado: null });
  };

  mostrarModalEditar = (artista) => {
    this.setState({ mostrarModal: true, artistaSeleccionado: artista });
  };

  cerrarModal = () => {
    this.setState({ mostrarModal: false, artistaSeleccionado: null });
  };

  alGuardar = () => {
    this.cargarDatos();
    this.cerrarModal();
  };

  cargarDatos = () => {
    let url = `${urlApi}artistas?page=${this.state.paginaActual}&limit=${this.state.limite}&cadena=${this.state.busqueda}`;
    axios.get(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
      .then((response) => {
        const data = response.data.data || response.data;
        const total = response.data.totalPages || 1;
        this.setState({ artistas: data, totalPaginas: total });
      })
      .catch((error) => console.error(error));
  };

  eliminar = async (id, nombre) => {
    const { notificacion } = this.props;
    if (await confirm(`¿Estás seguro de eliminar al artista ${nombre}?`)) {
      let url = `${urlApi}artistas/${id}`;
      axios.delete(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
        .then(() => {
          if (notificacion) notificacion("Artista eliminado correctamente", "success");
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

  // Renderizado de la tabla
  registros = () => {
    return this.state.artistas.map((artista, index) => (
      <tr key={index}>
        <th scope="row">{artista.art_id}</th>
        <td>{artista.art_nombre}</td>
        <td>{artista.art_pais}</td>
        <td>{artista.art_estilo}</td>
        <td>{artista.art_fecha_nacimiento ? artista.art_fecha_nacimiento.split('T')[0] : ''}</td>
        <td>
          <div className="d-flex gap-2">
            <button className="btn btn-sm" style={{ background: 'transparent', border: 'none' }}
                onClick={() => this.mostrarModalEditar(artista)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button className="btn btn-sm" style={{ background: 'transparent', border: 'none', color: 'red' }}
                onClick={() => this.eliminar(artista.art_id, artista.art_nombre)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            </button>
          </div>
        </td>
      </tr>
    ));
  };

  modalStyle = {
    Overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
    Content: { backgroundColor: "white", padding: "20px", borderRadius: "8px", width: "700px", maxWidth: "90%", maxHeight: "90vh", overflowY: "auto" }
  };

  render() {
    return (
      <div className="container mt-4">
        <h1 className="mb-4">Lista de Artistas</h1>
        <div className="table-responsive">
          <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
            <div className="search-wrapper">
                <i className="bi bi-search search-icon"></i>
                <input type="text" className="search-input" placeholder="Buscar artista..." onKeyPress={this.buscarTexto} onChange={(e) => this.setState({busqueda: e.target.value})} />
            </div>
            <button className="btn btn-primary btn-nuevo" onClick={this.mostrarModalNuevo}>
                <i className="bi bi-plus-circle me-2"></i> Nuevo
            </button>
          </div>

          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Nombre Artístico</th>
                <th>País</th>
                <th>Estilo</th>
                <th>F. Nacimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>{this.registros()}</tbody>
          </table>
        </div>

        {/* MODAL */}
        {this.state.mostrarModal && (
          <div className="modal-overlay" style={this.modalStyle.Overlay}>
            <div className="modal-content" style={this.modalStyle.Content}>
              <FormularioArtistas
                artistaAEditar={this.state.artistaSeleccionado}
                onClose={this.cerrarModal}
                onGuardar={this.alGuardar}
                notificacion={this.props.notificacion} // <--- ¡AQUÍ PASAMOS LA NOTIFICACIÓN!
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
    return <DatosArtistas {...props} navigate={navigate} />;
}
export default Contenedor;