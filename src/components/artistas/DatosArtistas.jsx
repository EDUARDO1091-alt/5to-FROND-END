import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../../services/apirest";
import FormularioArtistas from "./FormularioArtistas"; // Importación corregida

class DatosArtistas extends React.Component {
  state = {
    registros: [],
    paginaActual: 1,
    cadenaDeBusqueda: "",
    token: localStorage.getItem('token'),
    total_paginas: 0,
    mostrarModal: false,
    ArtistaSeleccionado: null // Cambiado de EquipoSeleccionado
  };

  componentDidMount = () => {
    this.cargarDatos();
  }

  cambiarIdForaneo(codigo, dato) {
        const { EditarVariable } = this.props;
        EditarVariable(codigo, dato);
        const { cerrarModal } = this.props;
        cerrarModal();
    }

  mostrarModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      ArtistaSeleccionado: null
    });
  }

  mostrarModalEditar = (artista) => {
    this.setState({
      mostrarModal: true,
      ArtistaSeleccionado: artista
    });
  }

  cerrarModal = () => {
    this.setState({ mostrarModal: false });
  }

  alGuardar = () => {
    this.cargarDatos();
    this.cerrarModal();
  }

  cargarDatos = () => {
    let url = `${API_URL}artistas?page=${this.state.paginaActual}&cadena=${this.state.cadenaDeBusqueda}`;
    
    axios
      .get(url, { headers: { 'Authorization': `Bearer ${this.state.token}` } })
      .then((response) => {
        this.setState({
          registros: response.data.data,
          total_paginas: response.data.totalPages
        });
      })
      .catch((error) => {
        console.error("Error al cargar artistas:", error);
      });
  };

  eliminar = (id, nombre) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar al artista ${nombre}?`)) {
      let url = `${API_URL}artistas/${id}`;
      axios
        .delete(url, { headers: { 'Authorization': `Bearer ${this.state.token}` } })
        .then(() => {
          alert("Artista eliminado correctamente");
          this.cargarDatos();
        })
        .catch((error) => {
          const mensajeError = error.response?.data?.error || "Error al eliminar";
          alert(mensajeError);
        });
    }
  }

  PaginasSiguiente = () => {
    if (this.state.paginaActual < this.state.total_paginas) {
      this.setState({
        paginaActual: this.state.paginaActual + 1,
      }, () => {
        this.cargarDatos();
      })
    }
  }

  PaginasAnterior = () => {
    if (this.state.paginaActual > 1) {
      this.setState(
        { paginaActual: this.state.paginaActual - 1 },
        () => { this.cargarDatos(); }
      )
    }
  }

  buscarTexto = (e) => {
    if (e.charCode === 13) {
      this.setState({
        paginaActual: 1,
        cadenaDeBusqueda: e.target.value
      }, () => { this.cargarDatos() });
    }
  }

  render() {
    return (
      <div>
        <div className="col-10 position-absolute top-0 start-50 translate-middle-x mt-5">
          <h1 className="text-center mb-4">Gestión de Artistas - Museo</h1>
          
          <div className="d-flex mb-3">
            <button className="btn btn-success" onClick={this.mostrarModalNuevo}>
              Nuevo Artista
            </button>
            <input
              type="text"
              placeholder="Buscar por nombre, país o estilo... (Enter)"
              onKeyPress={this.buscarTexto}
              className="form-control"
              style={{ marginLeft: "10px", width: "400px" }}
            />
          </div>

          <table className="table table-hover">
            <thead className="table-dark">
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nombre</th>
                <th scope="col">País</th>
                <th scope="col">Estilo</th>
                <th scope="col">Nacimiento</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {this.state.registros.map((value, index) => {
                return (
                  <tr key={index}>
                    <th scope="row">{value.art_id}</th>
                    <td>{value.art_nombre}</td>
                    <td>{value.art_pais}</td>
                    <td>{value.art_estilo}</td>
                    <td>{value.art_fecha_nacimiento ? value.art_fecha_nacimiento.split('T')[0] : 'N/A'}</td>
                    <td>
                      <svg
                        onClick={() => this.mostrarModalEditar(value)}
                        xmlns="http://www.w3.org/2000/svg"
                        width="24" height="24" viewBox="0 0 24 24"
                        fill="none" stroke="#007aff" strokeWidth="2"
                        style={{ cursor: 'pointer', marginRight: '10px' }}
                      >
                        <path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" />
                        <path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" />
                        <path d="M16 5l3 3" />
                      </svg>

                      {/* Botón Eliminar */}
                      <svg
                        onClick={() => this.eliminar(value.art_id, value.art_nombre)}
                        xmlns="http://www.w3.org/2000/svg"
                        width="24" height="24" viewBox="0 0 24 24"
                        fill="none" stroke="#ff2d55" strokeWidth="2"
                        style={{ cursor: 'pointer' }}
                      >
                        <path d="M4 7l16 0" />
                        <path d="M10 11l0 6" />
                        <path d="M14 11l0 6" />
                        <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                        <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                      </svg>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="d-flex align-items-center justify-content-center mt-4">
            <button type="button" className="btn btn-secondary" onClick={this.PaginasAnterior}>Anterior</button>
            <input type="text" readOnly value={`${this.state.paginaActual} de ${this.state.total_paginas}`}
              className="form-control mx-2 text-center" style={{ width: "120px" }} />
            <button type="button" className="btn btn-secondary" onClick={this.PaginasSiguiente}>Siguiente</button>
          </div>
        </div>

        {this.state.mostrarModal && (
          <div className="modal-overlay" style={modalStyles.Overlay}>
            <div className="modal-content" style={modalStyles.content}>
              <FormularioArtistas
                ArtistaAEditar={this.state.ArtistaSeleccionado}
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

const modalStyles = {
  Overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    backdropFilter: 'blur(3px)'
  },
  content: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '12px',
    maxWidth: '600px', // Un poco más ancho para la biografía
    width: '90%',
    maxHeight: '85vh',
    overflowY: 'auto',
    boxShadow: '0px 10px 25px rgba(0,0,0,0.5)',
    position: 'relative'
  }
};

function ContenedorNavegacion(props) {
  let navigate = useNavigate();
  return <DatosArtistas {...props} navigate={navigate} />;
}

export default ContenedorNavegacion;
