import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest.js";
import axios from "axios";
import FormularioProfesores from "./FormularioProfesores";
import { confirm } from "../../utils/Confirmation.js";
import Header from "../Header.jsx";

class DatosProfesores extends React.Component {
  state = {
    profesores: [],
    paginaActual: 1,
    limite: 5,
    busqueda: "",
    token: localStorage.getItem("token"),
    totalPaginas: 0,
    mostrarModal: false,
    profesoresSelect: null,    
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
    this.listarProfesores();
  }  

  mostrarModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      profesoresSelect: null
    })
  }

  mostrarModalEditar = (id) => {
    this.setState({
      mostrarModal: true,
      profesoresSelect: id
    })
  }

  cerrarModal = () => {
    this.setState({
      mostrarModal: false,
      profesoresSelect: null
    })
  }

  alGuardar = () => {
    this.listarProfesores();
    this.cerrarModal();
  }

  listarProfesores = () => {
    let url = urlApi + "profesores?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
    axios.get(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
    .then(response => {
      this.setState({
        profesores: response.data.data,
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
      this.listarProfesores();
    })
    }
  }

  buscarTexto = async e =>{

    if (e.charCode === 13){

        this.setState({
          paginaActual: 1,
          busqueda: e.target.value,
        }, ()=>{
          this.listarProfesores();
        })
    }
  }

  PaginaAnterior = () => {
    if (this.state.paginaActual > 1) {
      this.setState({
        paginaActual: this.state.paginaActual - 1
      }, ()=>{
        this.listarProfesores();
      })
    }
  }


  registros = () => {
    return this.state.profesores.map((profesor, index) => {
      return (
        <tr key={index}>
          <th style={this.tableCell} scope="row">{profesor.id}</th>
          <td style={this.tableCell}>{profesor.nombre}</td>
          <td style={this.tableCell}>{profesor.apellido}</td>
          <td style={this.tableCell}>{profesor.telefono}</td>
          <td style={this.tableCell}>{profesor.correo}</td>
          <td style={this.tableCell}>
            <button className="btn btn-primary btn-sm me-2" onClick={() => 
                this.mostrarModalEditar(profesor)}>
                <i className="bi bi-pencil-square" ></i> Editar</button>
            <button className="btn btn-danger btn-sm" onClick={() => this.eliminarProfesor(profesor.id, profesor.nombre)}><i className="bi bi-trash"></i> Eliminar </button>
          </td>
        </tr>
      )
    })
  }

  eliminarProfesor = async (id, nombre) => {
    const {notificacion} = this.props;
    if(await confirm(`¿Estás seguro de eliminar el profesor ${nombre}?`)) {
      // Lógica para eliminar el profesor
      let url=urlApi+"profesores/"+id;
      axios.delete(url, {headers: {'Authorization': `Bearer ${this.state.token}`}})
      .then(response => {
        this.listarProfesores();
        notificacion("Profesor eliminado correctamente", "success");
      }).catch(error => {
        //notificación de error
        notificacion(error.response.data.message || "Error al eliminar el profesor"+ error);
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
      <div className="text-center container mt-4">
        <Header />
        <h1 className="display-5 fw-bold text-primary">Lista de Profesores</h1>

        <div>

        <center className="mt-5">
        <input type="text" style={{marginRight: "20px", width: "323px", textTransform: "uppercase"}} 
        placeholder="Busqueda por id nombre y apellido" onKeyPress={this.buscarTexto}/>
        </center>

        <button type="button" className="btn btn-primary mb-3 mt-4" onClick={this.mostrarModalNuevo}>
          <i className="bi bi-plus-circle"></i> Nuevo Registro
        </button>

          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                 <th style={this.tableHeader} scope="col">ID</th>
                <th style={this.tableHeader} scope="col">Nombre</th>
                <th style={this.tableHeader} scope="col">Apellido</th>
                <th style={this.tableHeader} scope="col">Telefono</th>
                <th style={this.tableHeader} scope="col">Correo</th>
                <th style={this.tableHeader} scope="col">Acciones</th>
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
            <FormularioProfesores profesoresEditar={this.state.profesoresSelect} 
            onClose={this.cerrarModal} 
            onGuardar={this.alGuardar}
            notificacion={this.props.notificacion}/>
          </div>
        )}
      </div>
    );
  }
}


function Contenedor(props) {
  let navigate = useNavigate();
  return <DatosProfesores {...props} navigate={navigate} />;
}

export default Contenedor;