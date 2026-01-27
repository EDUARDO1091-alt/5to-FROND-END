import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioEstudiante from "./FormularioEstudiante";
import { confirm } from "../../utils/Confirmation";
import Header from "../Header";

class DtEstudiantes extends React.Component {
  state = {
    registros: [],
    pagina_actual: 1,
    cadena_busqueda: "",
    token: localStorage.getItem("token"),
    total_paginas: 0,
    mostrar_modal: false,
    estudianteSeleccionado: null, // Aquí se guardará el objeto completo, no solo el ID
  };

  componentDidMount = () => {
    this.cargarDatos();
  };

  mostrarModalNuevo = () => {
    this.setState({
      mostrar_modal: true,
      estudianteSeleccionado: null,
    });
  };

  // Recibe el objeto completo del estudiante (value)
  mostrarModalEditar = (estudiante) => {
    this.setState({
      mostrar_modal: true,
      estudianteSeleccionado: estudiante,
    });
  };

  cerrarModal = () => {
    this.setState({ mostrar_modal: false });
  };

  alGuardarEstudiante = () => {
    this.cargarDatos();
    // No cerramos el modal aquí porque el hijo ya llama a onClose, 
    // pero si prefieres controlarlo desde aquí, descomenta la siguiente línea:
    // this.cerrarModal();
  };

  // AGREGADO: Función eliminar que faltaba
  eliminar = async (id, nombre) => {
    const {notificacion} = this.props;
    if(await confirm(`¿Estas seguro de eliminar a ${nombre}?`)){
      let url=urlApi+"estudiantes/"+id;
      axios.delete(url,{headers:{Authorization:`Bearer ${this.state.token}`}})
      .then((response)=>{
        notificacion("Estudiante eliminado correctamente", "success");
        this.cargarDatos();
      })
      .catch((error)=>{
        notificacion(error.response.data.message ||"Error al eliminar el estudiante"+ error);
      })
    }
  };

  cargarDatos = () => {
    let url =
      urlApi +
      "estudiantes?page=" +
      this.state.pagina_actual +
      "&cadena=" +
      this.state.cadena_busqueda;
    
    axios
      .get(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
      .then((response) => {
        // Aseguramos compatibilidad si la API devuelve arrays o estructuras diferentes
        const data = response.data.data || response.data; 
        const pages = response.data.totalPages || 1;

        this.setState({
          registros: data,
          total_paginas: pages,
        });
      })
      .catch((error) => {
        console.log("Error de Conexion", error);
      });
  };

  PaginaSiguiente = () => {
    if (this.state.pagina_actual < this.state.total_paginas) {
      this.setState({ pagina_actual: this.state.pagina_actual + 1 }, () => {
        this.cargarDatos();
      });
    }
  };

  PaginaAnterior = () => {
    if (this.state.pagina_actual > 1) {
      this.setState({ pagina_actual: this.state.pagina_actual - 1 }, () => {
        this.cargarDatos();
      });
    }
  };

  buscarTexto = async (e) => {
    // También permitimos buscar al presionar Enter o al escribir (opcional)
    if (e.charCode === 13) {
      this.setState(
        {
          pagina_actual: 1,
          cadena_busqueda: e.target.value,
        },
        () => {
          this.cargarDatos();
        }
      );
    }
  };

  render() {
    return (
      <div className="App">
        <header className="App-header fade-in">
          <div className="header-content">
            <h1 className="header-title">Datos de Estudiantes</h1>
            <p className="header-subtitle">
              Administra los estudiantes de la institución
            </p>
          </div>
          <Header />
        </header>

        <div className="main-container">
          {/* Panel de Estadísticas */}
          <div className="stats-panel slide-in">
            <div className="stat-card">
              <h3>Total Estudiantes</h3>
              <div className="number">{this.state.registros.length}</div>
            </div>
            <div className="stat-card">
              <h3>Página</h3>
              <div className="number">
                {this.state.pagina_actual}/{this.state.total_paginas}
              </div>
            </div>
          </div>


          <div className="filters-section">
            <button
              className="primary-button pulse-effect"
              onClick={this.mostrarModalNuevo}
            >
              Nuevo Estudiante
            </button>

            <input
              type="text"
              className="search-bar"
              placeholder="Busqueda por cedula, nombres o apellidos (Enter)"
              onKeyPress={this.buscarTexto}
            />
          </div>

          <div className="files-table-container">
            <table className="files-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Fecha Nacimiento</th>
                  <th>Género</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {this.state.registros.map((value, index) => (
                  <tr key={index} className="slide-in">
                    <td>{value.id}</td>
                    <td className="file-name">{value.nombre}</td>
                    <td>{value.apellido}</td>
                    <td>{value.fecha_nacimiento ? value.fecha_nacimiento.split('T')[0] : ''}</td>
                    <td>{value.genero}</td>
                    <td>{value.correo}</td>
                    <td>{value.telefono}</td>
                    <td>
                      <div className="file-actions">
                        <button
                          className="action-button preview-btn"
                          onClick={() => this.mostrarModalEditar(value)}
                          aria-label="Editar"
                        >
                          Editar
                        </button>
                        <button
                          className="action-button delete-btn"
                          onClick={() => this.eliminar(value.id, value.nombre)}
                          aria-label="Eliminar"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "20px",
              margin: "30px 0",
            }}
          >
            <button
              type="button"
              className="secondary-button"
              onClick={this.PaginaAnterior}
              disabled={this.state.pagina_actual <= 1}
            >
              Anterior
            </button>

            <span>
              {this.state.pagina_actual} de {this.state.total_paginas}
            </span>

            <button
              type="button"
              className="secondary-button"
              onClick={this.PaginaSiguiente}
              disabled={this.state.pagina_actual >= this.state.total_paginas}
            >
              Siguiente
            </button>
          </div>
        </div>

        {this.state.mostrar_modal && (
          <div className="modal-overlay" style={modalStyles.overlay}>
            <div className="modal-content" style={modalStyles.content}>
              {/* CORRECCIÓN: Se cambió estudianteId por estudianteAEditar */}
              <FormularioEstudiante
                estudianteAEditar={this.state.estudianteSeleccionado}
                onClose={this.cerrarModal}
                onGuardar={this.alGuardarEstudiante}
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
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  content: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "8px",
    maxWidth: "500px", // Corregido Madwidth -> maxWidth
    width: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
  },
};

function ContenedorNavegacion(props) {
  let navigate = useNavigate();
  return <DtEstudiantes {...props} navigate={navigate} />;
}

export default ContenedorNavegacion;