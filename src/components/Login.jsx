import React from "react";
import '../css/Login.css'; 
import { apiUrl } from '../services/apirest';
import { useNavigate } from "react-router-dom";
import axios from "axios";

class Login extends React.Component {
    state = {
        form: {
            usu_usuario: "", 
            usu_contrasena: ""
        },
        error: false,
        errorMsg: ""
    }

    manejadorOnchange = async e => {
        this.setState({
            form: {
                ...this.state.form,
                [e.target.name]: e.target.value
            }
        })
    }

    // --- NUEVA FUNCIÓN PARA CAPTURAR EL SUBMIT DEL FORMULARIO ---
    manejadorSubmit = (e) => {
        e.preventDefault(); // Evita que la página se recargue al dar Enter
        this.manejadorLogin(); // Llama a tu función original
    }

    manejadorLogin = () => {
        let url = apiUrl + "auth/login"; 
        
        axios.post(url, this.state.form)
            .then(response => {
                if (response.data.message === "Login exitoso") { 
                    localStorage.setItem("token", response.data.token);
                    this.props.navigate('/Dashboard');
                } else {
                    this.setState({
                        error: true,
                        errorMsg: response.data.message
                    })
                }
            })
            .catch(error => {
                if(error.response){
                    this.setState({
                        error: true,
                        errorMsg: error.response.data.message || "Credenciales incorrectas"
                    })
                } else if(error.request){
                    this.setState({
                        error: true,
                        errorMsg: "No se puede conectar con el servidor"
                    })
                } else {
                    this.setState({
                        error: true,
                        errorMsg: "Ocurrió un error inesperado"
                    })
                }
            })
    }

    render() {
        return (
            <React.Fragment>
                <section className="vh-100">
                    <div className="container-fluid h-custom">
                        <div className="row d-flex justify-content-center align-items-center h-100">
                            <div className="col-md-9 col-lg-6 col-xl-5">
                                <img src="https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-login-form/draw2.webp" className="img-fluid" alt="Imagen de Login" />
                            </div>
                            <div className="col-md-8 col-lg-6 col-xl-4 offset-xl-1">
                                
                                {/* --- AQUÍ EL CAMBIO: onSubmit --- */}
                                <form onSubmit={this.manejadorSubmit}>
                                    <div className="d-flex flex-row align-items-center justify-content-center justify-content-lg-start">
                                        <p className="lead fw-normal mb-0 me-3">Iniciar sesión con</p>
                                        <button type="button" className="btn btn-primary btn-floating mx-1">
                                            <i className="fab fa-facebook-f"></i>
                                        </button>
                                        <button type="button" className="btn btn-primary btn-floating mx-1">
                                            <i className="fab fa-twitter"></i>
                                        </button>
                                        <button type="button" className="btn btn-primary btn-floating mx-1">
                                            <i className="fab fa-linkedin-in"></i>
                                        </button>
                                    </div>

                                    <div className="divider d-flex align-items-center my-4">
                                        <p className="text-center fw-bold mx-3 mb-0">O</p>
                                    </div>

                                    {/* Input USUARIO */}
                                    <div className="form-outline mb-4">
                                        <input 
                                            type="text" 
                                            id="usuarioInput" 
                                            className="form-control form-control-lg" 
                                            name="usu_usuario" 
                                            placeholder="Ingrese su usuario" 
                                            onChange={this.manejadorOnchange} 
                                        />
                                        <label className="form-label" htmlFor="usuarioInput">Usuario</label>
                                    </div>

                                    {/* Input CONTRASEÑA */}
                                    <div className="form-outline mb-3">
                                        <input 
                                            type="password" 
                                            id="passwordInput" 
                                            className="form-control form-control-lg" 
                                            name="usu_contrasena" 
                                            placeholder="Ingrese su contraseña" 
                                            onChange={this.manejadorOnchange} 
                                        />
                                        <label className="form-label" htmlFor="passwordInput">Contraseña</label>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center">
                                        <div className="form-check mb-0">
                                            <input className="form-check-input me-2" type="checkbox" value="" id="rememberMe" />
                                            <label className="form-check-label" htmlFor="rememberMe">
                                                Recordarme
                                            </label>
                                        </div>
                                        <a href="#!" className="text-body">¿Olvidaste tu contraseña?</a>
                                    </div>

                                    <div className="text-center text-lg-start mt-4 pt-2">
                                        {/* --- AQUÍ EL CAMBIO: type="submit" (Quitamos onClick) --- */}
                                        <button type="submit" className="btn btn-primary btn-lg">Ingresar</button>
                                        
                                        <p className="small fw-bold mt-2 pt-1 mb-0">¿No tienes cuenta? <a href="#!" className="link-danger">Registrarse</a></p>
                                    </div>

                                </form>

                                {this.state.error && (
                                    <div className="alert alert-danger mt-3">
                                        {this.state.errorMsg}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="d-flex flex-column flex-md-row text-center text-md-start justify-content-between py-4 px-4 px-xl-5 bg-primary">
                        <div className="text-white mb-3 mb-md-0">
                            Copyright © 2025. Todos los derechos reservados.
                        </div>
                    </div>
                </section>
            </React.Fragment>
        );
    }
}

function Contenedor(props) {
    let navigate = useNavigate();
    return <Login {...props} navigate={navigate} />
}

export default Contenedor;