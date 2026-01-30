import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest.js";
import axios from "axios";
import FormularioSalas from "./FormularioSalas";
import { confirm } from "../../utils/Confirmation.js";

class DatosSalas extends React.Component {
  state = {
    salas: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    salaSeleccionada: null,
  }

  tableStyles = {
    width: '100%',
    textAlign: 'center',
    margin: '0 auto',
    tableLayout: 'fixed'
  };
  tableHeader = {
    textAlign: 'center'
  };
  tableCell = {
    textAlign: 'center',
    verticalAlign: 'middle'
  };

  componentDidMount() {
    this.listarSalas();
  }

  mostrarModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      salaSeleccionada: null
    })
  }

  // Recibimos el objeto completo de la sala
  mostrarModalEditar = (sala) => {
    this.setState({
      mostrarModal: true,
      salaSeleccionada: sala
    })
  }

  cerrarModal = () => {
    this.setState({
      mostrarModal: false,
      salaSeleccionada: null
    })
  }

  alGuardar = () => {
    this.listarSalas();
    this.cerrarModal();
  }

  listarSalas = () => {
    // Ajustamos la URL para apuntar a 'salas'
    let url = urlApi + "salas?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
    axios.get(url, { headers: { 'Authorization': `Bearer ${this.state.token}` } })
      .then(response => {
        // Adaptamos la respuesta a la estructura de tu backend (data.data o data directo)
        const data = response.data.data || response.data;
        const totalPages = response.data.totalPages || 1;
        
        this.setState({
          salas: data,
          totalPaginas: totalPages
        })
      }).catch(error => {
        console.log(error);
      })
  }


  PaginaSiguiente = () => {
    if (this.state.paginaActual < this.state.totalPaginas) {
      this.setState({
        paginaActual: this.state.paginaActual + 1
      }, () => {
        this.listarSalas();
      })
    }
  }

  buscarTexto = async e => {
    if (e.charCode === 13) {
      this.setState({
        paginaActual: 1,
        busqueda: e.target.value,
      }, () => {
        this.listarSalas();
      })
    }
  }

  PaginaAnterior = () => {
    if (this.state.paginaActual > 1) {
      this.setState({
        paginaActual: this.state.paginaActual - 1
      }, () => {
        this.listarSalas();
      })
    }
  }


  registros = () => {
    return this.state.salas.map((sala, index) => {
      return (
        <tr key={index}>
          <th style={this.tableCell} scope="row">{sala.sal_id}</th>
          <td style={this.tableCell}>{sala.sal_nombre}</td>
          <td style={this.tableCell}>{sala.sal_piso}</td>
          <td style={this.tableCell}>{sala.sal_tipo}</td>
          <td style={this.tableCell}>{sala.sal_capacidad}</td>
          <td style={this.tableCell}>{sala.sal_estado}</td>

          <td style={this.tableCell}>
            <button className="btn btn-sm me-2" style={{ background: 'transparent', border: 'none' }}
              onClick={() => this.mostrarModalEditar(sala)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                <path d="M11.192 17.966c-3.242 -.28 -5.972 -2.269 -8.192 -5.966c2.4 -4 5.4 -6 9 -6c3.326 0 6.14 1.707 8.442 5.122" />
                <path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" />
              </svg>
            </button>
            <button className="btn btn-sm" style={{ background: 'transparent', border: 'none', color: 'red' }}
              onClick={() => this.eliminarSala(sala.sal_id, sala.sal_nombre)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6a1 1 0 0 1 .117 1.993l-.117 .007h-.081l-.919 11a3 3 0 0 1 -2.824 2.995l-.176 .005h-8c-1.598 0 -2.904 -1.249 -2.992 -2.75l-.005 -.167l-.923 -11.083h-.08a1 1 0 0 1 -.117 -1.993l.117 -.007h16z" />
                <path d="M14 2a2 2 0 0 1 2 2a1 1 0 0 1 -1.993 .117l-.007 -.117h-4l-.007 .117a1 1 0 0 1 -1.993 -.117a2 2 0 0 1 1.85 -1.995l.15 -.005h4z" />
              </svg>
            </button>
          </td>
        </tr>
      )
    })
  }

  eliminarSala = async (id, nombre) => {
    const { notificacion } = this.props; // Asumimos que pasas una función de notificación
    if (await confirm(`¿Estás seguro de eliminar la sala ${nombre}?`)) {
      
      let url = urlApi + "salas/" + id;
      axios.delete(url, { headers: { 'Authorization': `Bearer ${this.state.token}` } })
        .then(response => {
          this.listarSalas();
          if(notificacion) notificacion("Sala eliminada correctamente", "success");
        }).catch(error => {
          // Notificación de error
          const msg = error.response?.data?.error || "Error al eliminar la sala";
          if(notificacion) notificacion(msg);
          else alert(msg);
        })
    }
  }

  modalStyle = {
    Overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000
    },
    Content: {
      backgroundColor: "white",
      padding: "20px",
      borderRadius: "5px",
      boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
      width: "800px",
      maxWidth: "90%",
      maxHeight: "90vh",
      overflowY: "auto"
    },
  };

  render() {
    return (
      <div className="container mt-4">
        <h1 className="mb-4">Lista de Salas</h1>
        <div className="table-responsive">
          <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
            <div className="search-wrapper">
              <i className="bi bi-search search-icon"></i>
              <input
                type="text"
                className="search-input"
                placeholder="Buscar por nombre o tipo"
                onKeyPress={this.buscarTexto}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary btn-nuevo"
              onClick={this.mostrarModalNuevo}
            >
              <i className="bi bi-plus-circle me-2"></i> Nuevo
            </button>
          </div>

          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nombre</th>
                <th scope="col">Piso</th>
                <th scope="col">Tipo</th>
                <th scope="col">Capacidad</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>{this.registros()}</tbody>
          </table>
          <center>
            <button
              type="button"
              className="btn btn-dark"
              onClick={this.PaginaAnterior}
              disabled={this.state.paginaActual <= 1}
            >
              <i className="bi bi-chevron-left"></i> Anterior
            </button>
            <input
              type="text"
              readOnly
              value={this.state.paginaActual + " - " + this.state.totalPaginas}
              className="form-control d-inline-block text-center mx-2"
              style={{ width: "100px" }}
            />
            <button
              type="button"
              className="btn btn-dark"
              onClick={this.PaginaSiguiente}
              disabled={this.state.paginaActual >= this.state.totalPaginas}
            >
              Siguiente <i className="bi bi-chevron-right"></i>
            </button>
          </center>
        </div>

        {this.state.mostrarModal && (
          <div className="modal-overlay" style={this.modalStyle.Overlay}>
            <div className="modal-content" style={this.modalStyle.Content}>
              <FormularioSalas
                salaAEditar={this.state.salaSeleccionada}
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
  return <DatosSalas {...props} navigate={navigate} />;
}

export default Contenedor;