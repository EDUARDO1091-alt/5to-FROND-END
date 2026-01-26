import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioInscripciones from "./FormularioInscripciones";
import { confirm } from '../../utils/Confirmation';


class DatosInscripciones extends React.Component {
  state = {
    inscripciones: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    InscripcionSelect: null,
    

  }


  componentDidMount() {
    this.listarInscripciones();
  }
  



  mostrarModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      InscripcionSelect: null
    })
  }

  mostrarModalEditar = (id) => {
    this.setState({
      mostrarModal: true,
      InscripcionSelect: id
    })
  }

  cerrarModal = () => {
    this.setState({
      mostrarModal: false,
      InscripcionSelect: null
    })
  }

  alGuardar = () => {
    this.listarInscripciones();
    this.cerrarModal();
  }

  

  listarInscripciones = () => {
    let url = urlApi + "inscripciones?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
    axios
    .get(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
    .then(response => {
      this.setState({
        inscripciones: response.data.data,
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
      this.listarInscripciones();
    })
    }
  }

  buscarTexto = async e =>{

    if (e.charCode == 13){

        this.setState({
          paginaActual: 1,
          busqueda: e.target.value,

        }, ()=>{
          this.listarInscripciones();
        })

    }

  }

  PaginaAnterior = () => {
    if (this.state.paginaActual > 1) {
      this.setState({
        paginaActual: this.state.paginaActual - 1
      }, ()=>{
        this.listarInscripciones();
      })
    }
  }

  eliminarInscripcion  = async (id, nombre_estudiante) => {
    const {notificacion} = this.props;
    if (await confirm("¿Estás seguro de eliminar a " + nombre_estudiante + "?")) {
      let url = urlApi + "inscripciones/" + id;
      axios
      .delete(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
      .then(response => {
        notificacion("Inscripcion eliminada correctamente", "success");
        this.listarInscripciones();

      }).catch(err => {
        //notificacion("Error al eliminar la inscripcion", "error");
        notificacion(err.response.data.message || 'Error al eliminar'+ err);

      })
    }
  }

  registros = () => {
    return this.state.inscripciones.map((inscripcion, index) => {
      return (
        <tr key={index}>
          <th scope="row">{inscripcion.id}</th>
          <td>{inscripcion.estudiante_id}</td>
          <td>{inscripcion.nombre_estudiante}</td>
          <td>{inscripcion.apellido_estudiante}</td>
          <td>{inscripcion.curso_id}</td>
          <td>{inscripcion.fecha}</td>
          <td>{inscripcion.observacion}</td>
          <td>
            <button className="btn btn-primary btn-sm me-2" onClick={() => this.mostrarModalEditar(inscripcion)}><i className="bi bi-pencil-square" ></i> Editar</button>
            <button className="btn btn-danger btn-sm" onClick={() => this.eliminarInscripcion(inscripcion.id, inscripcion.nombre_estudiante)}><i className="bi bi-trash"></i> Eliminar</button>
          </td>
        </tr>
      )
    })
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
    },
    Content: {
      backgroundColor: "white",
      padding: "20px",
      borderRadius: "5px",
      boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
      width: "800px",
      maxWidth: "90%",
    },
  };
  
  render() {
    return (
      <div className="container mt-4">
        <h1 className="mb-4">Lista de Inscripciones</h1>
        <div className="table-responsive">

        <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
          <div className="search-wrapper">
            <i className="bi bi-search search-icon"></i>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Buscar por ID, nombre o apellido..." 
              onKeyPress={this.buscarTexto}
            />
          </div>

          <button type="button" className="btn btn-primary btn-nuevo" onClick={this.mostrarModalNuevo}>
            <i className="bi bi-plus-circle me-2"></i> Nuevo
          </button>
        </div>

          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Estudiante id</th>
                <th scope="col">Nombre</th>
                <th scope="col">Apellido</th>
                <th scope="col">curso id</th>
                <th scope="col">fecha de inscripcion</th>
                <th scope="col">Observaciones</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {this.registros()}
            </tbody>
          </table>
          <center>

          <button type="button" className="btn btn-dark" onClick={this.PaginaAnterior}><i className="bi bi-chevron-left"></i> Anterior</button>
          <input type="text" readOnly value={this.state.paginaActual + " - " + this.state.totalPaginas} className="form-control d-inline-block text-center mx-2" style={{width: "100px"}}/>
          <button type="button" className="btn btn-dark" onClick={this.PaginaSiguiente}>Siguiente <i className="bi bi-chevron-right"></i></button>
        
        </center>
         </div>

        {this.state.mostrarModal && (
          <div className="modal-overlay" style={this.modalStyle.Overlay}>
            <div className="modal-content" style={this.modalStyle.Content}>
              <h2>Formulario de Inscripciones</h2>

              <FormularioInscripciones 
              InscripcionAEditar={this.state.InscripcionSelect} 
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
  return <DatosInscripciones {...props} navigate={navigate} />;
}

export default Contenedor;