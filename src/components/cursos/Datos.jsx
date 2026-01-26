import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import { Overlay } from "react-bootstrap";
import FormularioCursos from "./FormularioCursos";
import { confirm } from "../../utils/Confirmation";


class Datos extends React.Component {
  state = {
    registros: [],
    cursos: [],
    pagina_actual: 1,
    cadena_busqueda: "",
    token: localStorage.getItem("token"),
    toltal_paginas: 0,
    mostrarModal: false,
    cursoSelecionado: null,
  };

  componentDidMount = () => {
    this.cargarDetos();
  };

  mostrarModalNuevo = () => {
    this.cargarDetos();
  };

  ModalNuevo = () => {
    this.setState({
      mostrarModal: true,
      cursoSelecionado: null,
    });
  };

  modificarModalEditar = (id) => {
    this.setState({
      mostrarModal: true,
      cursoSelecionado: id,
    });
  };


  cerrarModal = () => {
    this.setState({
      mostrarModal: false,
      cursoSelecionado: null,
    });
  };

  alGuardar = () => {
    this.cargarDetos();
    this.cerrarModal();
  };

  cargarDetos = () => {
    let url =
      urlApi +
      "cursos?page=" +
      this.state.pagina_actual +
      "&cadena=" +
      this.state.cadena_busqueda;
    axios
      .get(url, { headers: { Authorization: `Bearer ${this.state.token}` } })
      .then((Response) => {
        this.setState({
          cursos: Response.data.data,
          toltal_paginas: Response.data.totalPages,
        });
      });
  };

  paginaAnterior = () => {
    if (this.state.pagina_actual > 1) {
      this.setState(
        {
          pagina_actual: this.state.pagina_actual - 1,
        },
        () => {
          this.cargarDetos();
        },
      );
    }
  };

  paginaSiguiente = () => {
    if (this.state.pagina_actual < this.state.toltal_paginas) {
      this.setState(
        {
          pagina_actual: this.state.pagina_actual + 1,
        },
        () => {
          this.cargarDetos();
        },
      );
    }
  };

  buscarTexto = async (e) => {
    if (e.charCode === 13) {
      this.setState(
        {
          pagina_actual: 1,
          cadena_busqueda: e.target.value,
        },
        () => {
          this.cargarDetos();
        },
      );
    }
  };
  
  eliminarCurso = async (id, nombre) => {
    const { notificacion } = this.props;
    try {
      const confirmado = await confirm("¿Estas seguro de eliminar el curso " + nombre + "?");
      if (!confirmado) return;
      let url = urlApi + "cursos/" + id;
      axios
        .delete(url, {
          headers: { Authorization: `Bearer ${this.state.token}` },
        })
        .then((Response) => {
          notificacion("Curso eliminado con éxito");
          this.cargarDetos();
        })
        .catch((error) => {
          notificacion("Error al eliminar el curso " + nombre + " ");
          console.log(error.response?.data?.message || "error al eliminar" + error);
        });
    } catch (e) {
      console.log(e);
    }
  };

  //http://localhost:5000/api/cursos?page=1&cadena
  registros = () => {
    return this.state.cursos.map((curso, index) => {
      return (
        <tr key={index}>
          <th scope="row">{curso.id}</th>
          <td>{curso.nombre}</td>
          <td>{curso.paralelo}</td>
          <td>{curso.codigo}</td>
          <td>{curso.descripcion}</td>
          <td>
            <button
              className="btn btn-primary btn-sm me-2"
              onClick={() => {
                this.modificarModalEditar(curso);
              }}
            >
              Editar
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                this.eliminarCurso(
                  curso.id,
                  curso.nombre
                );
              }}
            >
              Eliminar
            </button>
          </td>
        </tr>
      );
    });
  };

  render() {
    return (
      <div className="container mt-4">
        <h1 className="mb-4">Lista de curso</h1>
        <div className="table-responsive">
          <center>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={this.ModalNuevo}
            >
              Nuevo registro
            </button>
            <input
              type="text"
              style={{
                marginRight: "20px",
                marginLeft: "20px",
                textAlign: "center",
                width: "20%",
              }}
              onKeyPress={this.buscarTexto}
              placeholder="Ingrese una cadena de busqueda"
              onChange={(e) => {
                this.setState({ cadena_busqueda: e.target.value });
              }}
            />

            <br />
            <br />
          </center>
          <table className="table table-striped table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nombre</th>
                <th scope="col">paralelo</th>
                <th scope="col">codigo</th>
                <th scope="col">descripcion</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>{this.registros()}</tbody>
          </table>
          <center>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={this.paginaAnterior}
            >
              Anterior
            </button>
            <input
              type="text"
              readOnly
              value={
                this.state.pagina_actual + " de " + this.state.toltal_paginas
              }
              style={{
                marginRight: "20px",
                marginLeft: "20px",
                textAlign: "center",
                width: "120px",
              }}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={this.paginaSiguiente}
            >
              Siguiente
            </button>
          </center>
        </div>
        {this.state.mostrarModal && (
          <div className="modal-overlay" style={modalStyles.Overlay}>
            <div className="modal-content" style={modalStyles.content}>
              <FormularioCursos
                cursoAEditar={this.state.cursoSelecionado}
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

//estilos para ventana modal
const modalStyles = {
  Overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(164, 141, 175, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",

    //width: "100%",
    //height: "100%",
  },
  content: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "5px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
    maxWidth: "400px",
    width: "100%",
    maxHeight: "90vh",
  },
};

function Contenedor(props) {
  let navigate = useNavigate();
  return <Datos {...props} navigate={navigate} />;
}
export default Contenedor;
