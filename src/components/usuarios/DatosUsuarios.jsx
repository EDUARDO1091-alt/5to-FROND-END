import React from "react";
import { useNavigate } from "react-router-dom";
import { urlApi } from "../../services/apirest";
import axios from "axios";
import FormularioUsuarios from "./FormularioUsuarios";
import { confirm } from '../../utils/Confirmation';
// import modal from "../../css/Modal.css"; // Ya no es necesario si usas App.css

class DatosUsuarios extends React.Component {
    state = {
        usuarios: [],
        paginaActual: 1,
        limite: 5,
        busqueda: "",
        token: localStorage.getItem("token"),
        totalPaginas: 0,
        mostrarModal: false,
        usuarioSelect: null,
    }

    componentDidMount() {
        this.listarUsuarios();
    }

    mostrarModalNuevo = () => {
        this.setState({ mostrarModal: true, usuarioSelect: null })
    }

    mostrarModalEditar = (usuario) => {
        this.setState({ mostrarModal: true, usuarioSelect: usuario })
    }

    cerrarModal = () => {
        this.setState({ mostrarModal: false, usuarioSelect: null })
    }

    alGuardar = () => {
        this.listarUsuarios();
        this.cerrarModal();
    }

    listarUsuarios = () => {
        let url = urlApi + "usuarios?page=" + this.state.paginaActual + "&limit=" + this.state.limite + "&cadena=" + this.state.busqueda;
        axios.get(url, {
            headers: {
                'Authorization': `Bearer ${this.state.token}`
            }
        }).then(response => {
            const data = response.data.data || response.data;
            const total = response.data.totalPages || 1;
            this.setState({ usuarios: data, totalPaginas: total })
        }).catch(error => {
            console.log(error);
        })
    }

    PaginaSiguiente = () => {
        if (this.state.paginaActual < this.state.totalPaginas) {
            this.setState({
                paginaActual: this.state.paginaActual + 1
            }, () => {
                this.listarUsuarios();
            })
        }
    }

    buscarTexto = async e => {
        if (e.charCode === 13) {
            this.setState({
                paginaActual: 1,
                busqueda: e.target.value
            }, () => {
                this.listarUsuarios();
            })
        }
    }

    PaginaAnterior = () => {
        if (this.state.paginaActual > 1) {
            this.setState({
                paginaActual: this.state.paginaActual - 1
            }, () => {
                this.listarUsuarios();
            })
        }
    }

    eliminarUsuario = async (id, nombre) => {
        const { notificacion } = this.props;
        if (await confirm("¿Estás seguro de eliminar al usuario " + nombre + "?")) {
            let url = urlApi + "usuarios/" + id;
            axios.delete(url, {
                headers: {
                    'Authorization': `Bearer ${this.state.token}`
                }
            }).then(response => {
                if(notificacion) notificacion("Usuario eliminado correctamente", "success");
                this.listarUsuarios();
            }).catch(err => {
                const msg = err.response?.data?.message || err.response?.data?.error || 'Error al eliminar';
                if(notificacion) notificacion(msg, "error");
                else console.log(msg);
            })
        }
    }

    registros = () => {
        return this.state.usuarios.map((usuario, index) => {
            return (
                <tr key={index}>
                    <th scope="row">{usuario.usu_id}</th>
                    <td>{usuario.usu_usuario}</td>
                    <td>{usuario.usu_nombre}</td>
                    <td>{usuario.usu_correo}</td>
                    
                    {/* --- CORRECCIÓN FECHA: Solo muestra YYYY-MM-DD --- */}
                    <td>
                        {usuario.usu_fecha_registro 
                            ? usuario.usu_fecha_registro.split('T')[0] 
                            : 'Sin fecha'}
                    </td>

                    {/* --- CORRECCIÓN ROL: Muestra el rol tal cual viene de BD --- */}
                    <td>{usuario.usu_rol}</td>

                    <td>
                        <button className="btn btn-sm me-2" style={{ background: 'transparent', border: 'none' }}
                            onClick={() => this.mostrarModalEditar(usuario)}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                                <path d="M11.192 17.966c-3.242 -.28 -5.972 -2.269 -8.192 -5.966c2.4 -4 5.4 -6 9 -6c3.326 0 6.14 1.707 8.442 5.122" />
                                <path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" />
                            </svg>
                        </button>
                        <button className="btn btn-sm" style={{ background: 'transparent', border: 'none', color: 'red' }}
                            onClick={() => this.eliminarUsuario(usuario.usu_id, usuario.usu_usuario)}>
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

    // Estilos del modal (Overlay y Content)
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
        }
    };

    render() {
        return (
            <div className="container mt-4">
                <h1 className="mb-4">Lista de Usuarios</h1>
                <div className="table-responsive">

                    <div className="d-flex justify-content-between align-items-center mb-4 table-actions">
                        <div className="search-wrapper">
                            <i className="bi bi-search search-icon"></i>
                            <input type="text" className="search-input" placeholder="Buscar por usuario o nombre..."
                                onKeyPress={this.buscarTexto} 
                                onChange={(e) => this.setState({ busqueda: e.target.value })}
                            />
                        </div>

                        <button type="button" className="btn btn-primary btn-nuevo"
                            onClick={this.mostrarModalNuevo}>
                            <i className="bi bi-plus-circle me-2"></i>
                            Nuevo
                        </button>
                    </div>

                    <table className="table table-striped table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Usuario</th>
                                <th scope="col">Nombre</th>
                                <th scope="col">Correo</th>
                                <th scope="col">F. Registro</th>
                                <th scope="col">Rol</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>{this.registros()}</tbody>
                    </table>
                    <center>
                        <button type="button" className="btn btn-dark"
                            onClick={this.PaginaAnterior}
                            disabled={this.state.paginaActual <= 1}>
                            <i className="bi bi-chevron-left"></i>
                            Anterior
                        </button>
                        <input type="text" readOnly
                            value={this.state.paginaActual + " - " + this.state.totalPaginas}
                            className="form-control d-inline-block text-center mx-2"
                            style={{ width: "100px" }} />
                        <button type="button" className="btn btn-dark"
                            onClick={this.PaginaSiguiente}
                            disabled={this.state.paginaActual >= this.state.totalPaginas}>
                            Siguiente
                            <i className="bi bi-chevron-right"></i>
                        </button>
                    </center>
                </div>

                {this.state.mostrarModal && (
                    <div className="modal-overlay" style={this.modalStyle.Overlay}>
                        <div className="modal-content" style={this.modalStyle.Content}>
                            <FormularioUsuarios 
                                usuarioAEditar={this.state.usuarioSelect}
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
    return <DatosUsuarios {...props} navigate={navigate} />;
}

export default Contenedor;