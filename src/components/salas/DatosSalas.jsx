import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioSalas from "./FormularioSalas";
import { confirm } from '../../utils/Confirmation';


class DatosSalas extends React.Component {
  state = {
    salas: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    salaSelect: null,
    

  }


  componentDidMount() {
    this.listarSalas();
  }
  



  mostrarModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      salaSelect: null
    })
  }

  mostrarModalEditar = (sala) => {
    this.setState({
      mostrarModal: true,
      salaSelect: sala
    })
  }

  cerrarModal = () => {
    this.setState({
      mostrarModal: false,
      salaSelect: null
    })
  }

  alGuardar = () => {
    this.listarSalas();
  }

  

  listarSalas = () => {
    let url = urlApi + "salas?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
    axios
    .get(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
    .then(response => {
      this.setState({
        salas: response.data.data,
        totalPaginas: response.data.totalPages

      })
    }).catch(error => {
      console.log(error);
    })
  }


  PaginaSiguiente = () => {
    
    if (this.state.paginaActual < this.state.totalPaginas) {
      this.setState({
        paginaActual: this.state.paginaActual + 1
    }, ()=>{
      this.listarSalas();
    })
    }
  }

  buscarTexto = async e =>{

    if (e.charCode === 13){

        this.setState({
          paginaActual: 1,
          busqueda: e.target.value,

        }, ()=>{
          this.listarSalas();
        })

    }

  }

  PaginaAnterior = () => {
    if (this.state.paginaActual > 1) {
      this.setState({
        paginaActual: this.state.paginaActual - 1
      }, ()=>{
        this.listarSalas();
      })
    }
  }

  eliminarSalas  = async (sal_id, sal_nombre) => {
    const {notificacion} = this.props;
    if (await confirm("¿Estás seguro de eliminar a " + sal_nombre + "?")) {
      let url = urlApi + "salas/" + sal_id;
      axios
      .delete(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
      .then(response => {
        notificacion("Salas eliminada correctamente", "success");
        this.listarSalas();

      }).catch(err => {
       
        notificacion(err.response.data.message || 'Error al eliminar'+ err);

      })
    }
  }

  // Helper for status badges
  renderStatusBadge = (estado) => {
    const isActive = estado === 'Activo' || estado === 'Disponible';
    return (
      <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
        {estado}
      </span>
    );
  };

  registros = () => {
    return this.state.salas.map((sala, index) => {
      return (
        <tr key={index}>
          <td className="fw-bold">#{sala.sal_id}</td>
          <td className="fw-medium">{sala.sal_nombre}</td>
          <td>{sala.sal_piso}</td>
          <td>{sala.sal_tipo}</td>
          <td>{sala.sal_capacidad} pers.</td>
          <td>{sala.sal_area} m²</td>
          <td>{this.renderStatusBadge(sala.sal_estado)}</td>
          <td>
            <div className="d-flex gap-2">
              <button className="btn btn-primary btn-sm" onClick={() => this.mostrarModalEditar(sala)}>
                Editar
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => this.eliminarSalas(sala.sal_id, sala.sal_nombre)}>
                Eliminar
              </button>
            </div>
          </td>
        </tr>
      )
    })
  }
  
  render() {
    return (
      <div className="container mt-5">
        
        <div className="d-flex align-items-center justify-content-between mb-4">
           <div>
             <h2 className="fw-bold mb-1" style={{color: '#2d3436'}}>Lista de Salas</h2>
           </div>
        </div>

        {/* Main Floating Card */}
        <div className="table-responsive">
          
          {/* Action Bar */}
          <div className="table-actions">
            <div className="search-wrapper">
              <i className="bi bi-search search-icon"></i>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Buscar por Nombre o Tipo..." 
                onKeyPress={this.buscarTexto}
              />
            </div>

            <button type="button" className="btn btn-nuevo" onClick={this.mostrarModalNuevo}>
              <i className="bi bi-plus-lg me-2"></i> Nuevo
            </button>
          </div>

          <table className="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Piso</th>
                <th>Tipo</th>
                <th>Capacidad</th>
                <th>Área</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {this.registros()}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
            <button type="button" className="btn btn-dark btn-sm" onClick={this.PaginaAnterior} disabled={this.state.paginaActual === 1}>
              Anterior
            </button>
            <span className="px-3 py-1 fw-bold text-muted">
              {this.state.paginaActual} - {this.state.totalPaginas > 0 ? this.state.totalPaginas : 1}
            </span>
            <button type="button" className="btn btn-dark btn-sm" onClick={this.PaginaSiguiente} disabled={this.state.paginaActual >= this.state.totalPaginas}>
              Siguiente
            </button>
          </div>

        </div>

        {this.state.mostrarModal && (
          <div className="custom-modal-overlay">
            <div className="custom-modal-content">
              <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                <h4 className="fw-bold m-0 text-dark">{this.state.salaSelect ? 'Editar Sala' : 'Nueva Sala'}</h4>
                <button type="button" className="btn-close" aria-label="Close" onClick={this.cerrarModal}></button>
              </div>

              <FormularioSalas
                SalasAEditar={this.state.salaSelect} 
                onClose={this.cerrarModal} 
                onGuardar={this.alGuardar }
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