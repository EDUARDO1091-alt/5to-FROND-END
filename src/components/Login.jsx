import React from "react";
import "../css/logun.css";
import { apiUrl } from "../services/apirest";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";

class Login extends React.Component {
  state = {
    form: {
      usu_usuario: "Toala", 
      usu_contrasena: "12345",
    },
    error: false,
    errorMsg: ""
  };

  manejadorOnChange = async (e) => {
    this.setState({
      form: {
        ...this.state.form,
        [e.target.name]: e.target.value,
      },
    });
  };

  manejadorLogin = (e) => {
    
    if (e) e.preventDefault(); 

    let url = apiUrl + "auth/login";
    axios
      .post(url, this.state.form)
      .then(response => {
        if (response.data.message === "Login exitoso") {
          localStorage.setItem("token", response.data.token);
          this.props.navigate('/dashboard');
        } else {
          this.setState({
            error: true,
            errorMsg: response.data.message
          });
        }
      })
      .catch(error => {
        let msg = "Ocurrió un error inesperado";
        if (error.response) {
          msg = error.response.data.message;
        } else if (error.request) {
          msg = "No se pudo conectar con el servidor";
        }
        this.setState({
          error: true,
          errorMsg: msg
        });
      });
  }

  render() {
    return (
      <React.Fragment>
        <section className="vh-100">
          <div className="container py-5 h-100">
            <div className="row d-flex align-items-center justify-content-center h-100">
              {/* Imagen decorativa */}
              <div className="col-md-8 col-lg-7 col-xl-6">
                <img
                  src="https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-login-form/draw2.svg"
                  className="img-fluid"
                  alt="Ilustración de Login"
                />
              </div>

              {/* Formulario */}
              <div className="col-md-7 col-lg-5 col-xl-5 offset-xl-1">
                {/* Agregamos onSubmit para permitir dar Enter */}
                <form onSubmit={this.manejadorLogin} autoComplete="off">
                  
                  {/* Usuario input */}
                  <div className="form-outline mb-4">
                    <input
                      type="text"
                      id="inputUsuario"
                      className="form-control form-control-lg"
                      name="usu_usuario"
                      value={this.state.form.usu_usuario} // Vinculamos value al estado
                      onChange={this.manejadorOnChange}
                      autoComplete="username"
                    />
                    <label className="form-label" htmlFor="inputUsuario">
                      Usuario
                    </label>
                  </div>

                  {/* Password input */}
                  <div className="form-outline mb-4">
                    <input
                      type="password"
                      id="inputPassword"
                      className="form-control form-control-lg"
                      name="usu_contrasena"
                      value={this.state.form.usu_contrasena} // Vinculamos value al estado
                      onChange={this.manejadorOnChange}
                      autoComplete="current-password"
                    />
                    <label className="form-label" htmlFor="inputPassword">
                      Contraseña
                    </label>
                  </div>

                  {/* Submit button - Cambiado a type="submit" */}
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-block"
                  >
                    Ingresar
                  </button>

                  <div className="divider d-flex align-items-center my-4">
                    <p className="text-center fw-bold mx-3 mb-0 text-muted">OR</p>
                  </div>

                  <a className="btn btn-primary btn-lg btn-block" style={{ backgroundColor: "#3b5998" }} href="#!" role="button">
                    <i className="fab fa-facebook-f me-2"></i>Continue with Facebook
                  </a>
                  
                  <br/> {/* Espacio visual */}

                  <a className="btn btn-primary btn-lg btn-block" style={{ backgroundColor: "#55acee" }} href="#!" role="button">
                    <i className="fab fa-twitter me-2"></i>Continue with Twitter
                  </a>

                </form>

                {/* Mensaje de Error */}
                {this.state.error && (
                  <div className="alert alert-danger mt-3" role="alert">
                    {this.state.errorMsg}
                  </div>
                )}

              </div>
            </div>
          </div>
        </section>
      </React.Fragment>
    );
  }
}


function ContenedorNavegacion(props) {
  let navigate = useNavigate();
  return <Login {...props} navigate={navigate} />;
}

export default ContenedorNavegacion;