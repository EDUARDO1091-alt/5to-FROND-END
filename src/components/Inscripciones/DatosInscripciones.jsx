import React from "react";
import {useNavigate} from "react-router-dom";
import {urlApi} from "../../services/apirest";
import axios from "axios";
import FormularioInscripciones from "./FormularioInscripciones";
import {confirm} from '../../utils/Confirmation';
import modal from "../../css/Modal.css";
import Componente from "../estudiantes/DtEstudiantes";
import DatosCursos from "../cursos/Datos";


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
        mostrarModalWin: false,
        modalType: ''
    }

    EditarVariable = (valorid, valorDato) => {
        this.setState({
            idForaneo: valorid,
            datoForaneo: valorDato
        });
    }

    abrirModal = (tipo) => {
        this.setState({mostrarModalWin: true, modalType: tipo});
    }

    cerrarModalWin = () => {
        this.setState({mostrarModalWin: false});
    }


    componentDidMount() {
        this.listarInscripciones();
    }


    mostrarModalNuevo = () => {
      const {EditarVariable}  = this.props;
      EditarVariable("", "");
      this.setState({mostrarModal: true, InscripcionSelect: null})
    }

    mostrarModalEditar = (id) => {
        this.setState({mostrarModal: true, InscripcionSelect: id})
    }

    cerrarModal = () => {
        this.setState({mostrarModal: false, InscripcionSelect: null})
    }

    alGuardar = () => {
        this.listarInscripciones();
        this.cerrarModal();
    }


    listarInscripciones = () => {
        let url = urlApi + "inscripciones?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
        axios.get(url, {
            headers: {
                'Authorization': `Bearer ${
                    this.state.token
                }`
            }
        }).then(response => {
            this.setState({inscripciones: response.data.data, totalPaginas: response.data.totalPages})
        }).catch(error => {
            console.log(error);
        })
    }


    PaginaSiguiente = () => {

        if (this.state.paginaActual < this.state.totalPaginas) {
            this.setState({
                paginaActual: this.state.paginaActual + 1
            }, () => {
                this.listarInscripciones();
            })
        }
    }

    buscarTexto = async e => {

        if (e.charCode == 13) {

            this.setState({
                paginaActual: 1,
                busqueda: e.target.value

            }, () => {
                this.listarInscripciones();
            })

        }

    }

    PaginaAnterior = () => {
        if (this.state.paginaActual > 1) {
            this.setState({
                paginaActual: this.state.paginaActual - 1
            }, () => {
                this.listarInscripciones();
            })
        }
    }

    eliminarInscripcion = async (id, nombre_estudiante) => {
        const {notificacion} = this.props;
        if (await confirm("¿Estás seguro de eliminar a " + nombre_estudiante + "?")) {
            let url = urlApi + "inscripciones/" + id;
            axios.delete(url, {
                headers: {
                    'Authorization': `Bearer ${
                        this.state.token
                    }`
                }
            }).then(response => {
                notificacion("Inscripcion eliminada correctamente", "success");
                this.listarInscripciones();

            }).catch(err => { // notificacion("Error al eliminar la inscripcion", "error");
                notificacion(err.response.data.message || 'Error al eliminar' + err);

            })
        }
    }

    registros = () => {
        return this.state.inscripciones.map((inscripcion, index) => {
            return (
                <tr key={index}>
                    <th scope="row">
                        {
                        inscripcion.id
                    }</th>
                    <td>{
                        inscripcion.nombre + " " + inscripcion.apellido
                    }</td>
                    <td>{
                        inscripcion.nombre_curso
                    }</td>
                    <td>{
                        inscripcion.fecha
                    }</td>
                    <td>{
                        inscripcion.observacion
                    }</td>
                    <td>
                        <button className="btn btn-sm me-2" style={{background: 'transparent', border: 'none'}}
                            onClick={() => this.mostrarModalEditar(inscripcion)}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                              <path d="M11.192 17.966c-3.242 -.28 -5.972 -2.269 -8.192 -5.966c2.4 -4 5.4 -6 9 -6c3.326 0 6.14 1.707 8.442 5.122" />
                              <path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" />
                            </svg>
                        </button>
                        <button className="btn btn-sm" style={{background: 'transparent', border: 'none', color: 'red'}}
                            onClick={() => this.eliminarInscripcion(inscripcion.id, inscripcion.estudiante_id)}>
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
            alignItems: "center"
        },
        Content: {
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "5px",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
            width: "800px",
            maxWidth: "90%"
        }
    };

    render() {
        return (
            <div className="container mt-4">
                <h1 className="mb-4">Lista de Inscripciones</h1>
                <div className="table-responsive">

                    <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
                        <div className="search-wrapper">
                            <i className="bi bi-search search-icon"></i>
                            <input type="text" className="search-input" placeholder="Buscar por ID, nombre o apellido..."
                                onKeyPress={
                                    this.buscarTexto
                                }/>
                        </div>

                        <button type="button" className="btn btn-primary btn-nuevo"
                            onClick={
                                this.mostrarModalNuevo
                        }>
                            <i className="bi bi-plus-circle me-2"></i>
                            Nuevo
                        </button>
                    </div>

                    <table className="table table-striped table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Estudiante</th>
                                <th scope="col">curso</th>
                                <th scope="col">fecha de inscripcion</th>
                                <th scope="col">Observaciones</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>{this.registros()}</tbody>
                    </table>
                    <center>

                        <button type="button" className="btn btn-dark"
                            onClick={
                                this.PaginaAnterior
                        }>
                            <i className="bi bi-chevron-left"></i>
                            Anterior</button>
                        <input type="text" readOnly
                            value={
                                this.state.paginaActual + " - " + this.state.totalPaginas
                            }
                            onChange={() => {}} 
                            className="form-control d-inline-block text-center mx-2"
                            style={
                                {width: "100px"}
                            }/>
                        <button type="button" className="btn btn-dark"
                            onClick={
                                this.PaginaSiguiente
                        }>Siguiente
                            <i className="bi bi-chevron-right"></i>
                        </button>

                    </center>
                </div>

                {
                this.state.mostrarModal && (
                    <div className="modal-overlay"
                        style={
                            this.modalStyle.Overlay
                    }>
                        <div className="modal-content"
                            style={
                                this.modalStyle.Content
                        }>
                            <h2>Formulario de Inscripciones</h2>

                            <FormularioInscripciones InscripcionAEditar={
                                    this.state.InscripcionSelect
                                }
                                onClose={
                                    this.cerrarModal
                                }
                                onGuardar={
                                    this.alGuardar
                                }
                                notificacion={
                                    this.props.notificacion
                                }
                                abrirModal={
                                    this.abrirModal
                                }
                                datoForaneo={
                                    this.props.datoForaneo
                                }
                                idForaneo={
                                    this.props.idForaneo
                                }/>


                        </div>
                    </div>
                )
            }

                {
                this.state.mostrarModalWin && <div className="modal">
                    <div className="contenido-modal">
                        <span className="close"
                            onClick={
                                this.cerrarModalWin
                        }>&times;</span>
                        {this.state.modalType === 'estudiante' ? (
                            <Componente EditarVariable={this.props.EditarVariable} cerrarModal={this.cerrarModalWin} NoModal={false} />
                        ) : (
                            <DatosCursos EditarVariable={this.props.EditarVariable} cerrarModal={this.cerrarModalWin} NoModal={false} />
                        )}
                    </div>
                </div>
            } </div>
        );
    }
}


function Contenedor(props) {
    let navigate = useNavigate();
    return <DatosInscripciones {...props}
        navigate={navigate}/>;
}

export default Contenedor;
