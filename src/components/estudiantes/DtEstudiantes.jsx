import React from "react";
import {useNavigate} from "react-router-dom";
import {urlApi} from "../../services/apirest";
import axios from "axios";
import FormularioEstudiante from "./FormularioEstudiante";
import {confirm} from "../../utils/Confirmation";
import modal from "../../css/Modal.css";

class DtEstudiantes extends React.Component {
    state = {
        registros: [],
        pagina_actual: 1,
        cadena_busqueda: "",
        token: localStorage.getItem("token"),
        total_paginas: 0,
        mostrar_modal: false,
        estudianteSeleccionado: null, // Aquí se guardará el objeto completo, no solo el ID
        mostrarModalWin: false
    };

    componentDidMount = () => {
        this.cargarDatos();
    };

    cambiarIdForaneo(codigo, dato) {
        const {EditarVariable} = this.props;
        EditarVariable(codigo, dato);
        const {cerrarModal} = this.props;
        cerrarModal();
    }

    abrirModal = () => {
        this.setState({mostrarModalWin: true});
    }

    cerrarModalWin = () => {
        this.setState({mostrarModalWin: false});
    }


    mostrarModalNuevo = () => {

        this.setState({mostrar_modal: true, estudianteSeleccionado: null});
    };

    // Recibe el objeto completo del estudiante (value)
    mostrarModalEditar = (estudiante) => {
        this.setState({mostrar_modal: true, estudianteSeleccionado: estudiante});
    };

    cerrarModal = () => {
        this.setState({mostrar_modal: false});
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
        if (await confirm(`¿Estas seguro de eliminar a ${nombre}?`)) {
            let url = urlApi + "estudiantes/" + id;
            axios.delete(url, {
                headers: {
                    Authorization: `Bearer ${
                        this.state.token
                    }`
                }
            }).then((response) => {
                notificacion("Estudiante eliminado correctamente", "success");
                this.cargarDatos();
            }).catch((error) => {
                notificacion(error.response.data.message || "Error al eliminar el estudiante" + error);
            })
        }
    };

    cargarDatos = () => {
        let url = urlApi + "estudiantes?page=" + this.state.pagina_actual + "&cadena=" + this.state.cadena_busqueda;

        axios.get(url, {
            headers: {
                Authorization: `Bearer ${
                    this.state.token
                }`
            }
        }).then((response) => { // Aseguramos compatibilidad si la API devuelve arrays o estructuras diferentes
            const data = response.data.data || response.data;
            const pages = response.data.totalPages || 1;

            this.setState({registros: data, total_paginas: pages});
        }).catch((error) => {
            console.log("Error de Conexion", error);
        });
    };

    PaginaSiguiente = () => {
        if (this.state.pagina_actual < this.state.total_paginas) {
            this.setState({
                pagina_actual: this.state.pagina_actual + 1
            }, () => {
                this.cargarDatos();
            });
        }
    };

    PaginaAnterior = () => {
        if (this.state.pagina_actual > 1) {
            this.setState({
                pagina_actual: this.state.pagina_actual - 1
            }, () => {
                this.cargarDatos();
            });
        }
    };

    buscarTexto = async (e) => { // También permitimos buscar al presionar Enter o al escribir (opcional)
        if (e.charCode === 13) {
            this.setState({
                pagina_actual: 1,
                cadena_busqueda: e.target.value
            }, () => {
                this.cargarDatos();
            });
        }
    };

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
                <h1 className="mb-4">Lista de Estudiantes</h1>
                <div className="table-responsive">
                    <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
                        <div className="search-wrapper">
                            <i className="bi bi-search search-icon"></i>
                            <input type="text" className="search-input" placeholder="Buscar por cédula, nombres o apellidos (Enter)"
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
                                <th scope="col">Nombre</th>
                                <th scope="col">Apellido</th>
                                <th scope="col">Fecha Nacimiento</th>
                                <th scope="col">Género</th>
                                <th scope="col">Correo</th>
                                <th scope="col">Teléfono</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>{this.state.registros.map((value, index) => (
                                <tr key={index}>
                                    <th scope="row">{value.id}</th>
                                    <td>{value.nombre}</td>
                                    <td>{value.apellido}</td>
                                    <td>{value.fecha_nacimiento ? value.fecha_nacimiento.split("T")[0] : ""}</td>
                                    <td>{value.genero}</td>
                                    <td>{value.correo}</td>
                                    <td>{value.telefono}</td>
                                    <td>
                                        <div>
                                            {this.props.NoModal === true ? (
                                                <React.Fragment>
                                                    <button className="btn btn-sm me-2" style={{background: 'transparent', border: 'none'}}
                                                        onClick={() => this.mostrarModalEditar(value)}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                          <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                                                          <path d="M11.192 17.966c-3.242 -.28 -5.972 -2.269 -8.192 -5.966c2.4 -4 5.4 -6 9 -6c3.326 0 6.14 1.707 8.442 5.122" />
                                                          <path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" />
                                                        </svg>
                                                    </button>
                                                    <button className="btn btn-sm" style={{background: 'transparent', border: 'none', color: 'red'}}
                                                        onClick={() => this.eliminar(value.id, value.nombre + ' ' + value.apellido)}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                                                          <path d="M20 6a1 1 0 0 1 .117 1.993l-.117 .007h-.081l-.919 11a3 3 0 0 1 -2.824 2.995l-.176 .005h-8c-1.598 0 -2.904 -1.249 -2.992 -2.75l-.005 -.167l-.923 -11.083h-.08a1 1 0 0 1 -.117 -1.993l.117 -.007h16z" />
                                                          <path d="M14 2a2 2 0 0 1 2 2a1 1 0 0 1 -1.993 .117l-.007 -.117h-4l-.007 .117a1 1 0 0 1 -1.993 -.117a2 2 0 0 1 1.85 -1.995l.15 -.005h4z" />
                                                        </svg>
                                                    </button>
                                                </React.Fragment>
                                            ) : (
                                                <button className="btn btn-sm" style={{background: 'transparent', border: 'none', color: 'green'}}
                                                    onClick={() => this.cambiarIdForaneo(value.id, value.nombre + ' ' + value.apellido)}>
                                                   <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#21d663ff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5" />
                                                    <path d="M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5" />
                                                    <path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5" />
                                                    <path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47" />
                                                </svg>
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}</tbody>
                    </table>

                    <center>
                        <button type="button" className="btn btn-dark"
                            onClick={
                                this.PaginaAnterior
                            }
                            disabled={
                                this.state.pagina_actual <= 1
                        }>
                            <i className="bi bi-chevron-left"></i>
                            Anterior
                        </button>
                        <input type="text" readOnly
                            value={
                                this.state.pagina_actual + " de " + this.state.total_paginas
                            }
                            onChange={() => {}}
                            className="form-control d-inline-block text-center mx-2"
                            style={
                                {width: "100px"}
                            }/>
                        <button type="button" className="btn btn-dark"
                            onClick={
                                this.PaginaSiguiente
                            }
                            disabled={
                                this.state.pagina_actual >= this.state.total_paginas
                        }>
                            Siguiente
                            <i className="bi bi-chevron-right"></i>
                        </button>
                    </center>
                </div>

                {
                this.state.mostrar_modal && (
                    <div className="modal-overlay"
                        style={
                            this.modalStyle.Overlay
                    }>
                        <div className="modal-content"
                            style={
                                this.modalStyle.Content
                        }>
                            <FormularioEstudiante estudianteAEditar={
                                    this.state.estudianteSeleccionado
                                }
                                onClose={
                                    this.cerrarModal
                                }
                                onGuardar={
                                    this.alGuardarEstudiante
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
            } </div>
        );
    }
}

function ContenedorNavegacion(props) {
    let navigate = useNavigate();
    return <DtEstudiantes {...props}
        navigate={navigate}/>;
}

export default ContenedorNavegacion;
