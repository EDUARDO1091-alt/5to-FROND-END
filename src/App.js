import React from "react";
import "./css/App.css";
import "bootstrap/dist/css/bootstrap.css";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, useParams } from "react-router-dom";

// Importación de componentes
import DatosInscripciones from "./components/Inscripciones/DatosInscripciones";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import FormularioInscripciones from "./components/Inscripciones/FormularioInscripciones";
import Navigation from "./components/Navigation";
// Importación de estudiantes
import DtEstudiantes from "./components/estudiantes/DtEstudiantes";
import FormularioEstudiantes from "./components/estudiantes/FormularioEstudiante";

// Importación de profesores
import DatosProfesores from "./components/profesores/DatosProfesores";
import FormularioProfesores from "./components/profesores/FormularioProfesores";

// Importación de cursos
import DatosCursos from "./components/cursos/Datos";
import FormularioCursos from "./components/cursos/FormularioCursos";

// Componente Wrapper para pasarle hooks de Router a la Clase
function withRouter(Component) {
  function ComponentWithRouterProp(props) {
    let location = useLocation();
    let navigate = useNavigate();
    let params = useParams();
    return <Component {...props} router={{ location, navigate, params }} />;
  }
  return ComponentWithRouterProp;
}

class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      NoModal: true,
      idForaneo: "0",
      datoForaneo: "0",
    };
    this.EditarVariable = this.EditarVariable.bind(this);
  }

  EditarVariable(valorid, valorDato) {
    this.setState({
      idForaneo: valorid,
      datoForaneo: valorDato
    });
  }

  notificacion = (mensaje) => {
    const parrafo = document.querySelector(".notificacion");
    if (parrafo) {
      parrafo.textContent = mensaje;
      parrafo.style.display = "block";
      setTimeout(() => {
        if (parrafo) parrafo.style.display = "none";
      }, 3000);
    }
  };

  render() {
    // Obtenemos la ubicación actual a través del wrapper
    const { location } = this.props.router;
    const showNav = location.pathname !== '/';

    return (
      <React.Fragment>
        {showNav && <Navigation />}

        <div className="notificacion" style={{ display: 'none' }}></div>
        
        <div className={showNav ? "page-container" : "login-container"}>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/Dashboard" element={<Dashboard />} />
            {/* Rutas de Inscripciones */}
            <Route path="/Inscripciones" element={<DatosInscripciones notificacion={this.notificacion} EditarVariable={this.EditarVariable} idForaneo={this.state.idForaneo} datoForaneo={this.state.datoForaneo} />} />
            <Route path="/FormularioInscripciones" element={<FormularioInscripciones notificacion={this.notificacion} />} />
            {/* Rutas de Estudiantes */}
            <Route path="/Estudiantes" element={<DtEstudiantes notificacion={this.notificacion} NoModal={this.state.NoModal}/>} />
            <Route path="/FormularioEstudiantes" element={<FormularioEstudiantes notificacion={this.notificacion} />} />
            {/* Rutas de Profesores */}
            <Route path="/Profesores" element={<DatosProfesores notificacion={this.notificacion} />} />
            <Route path="/FormularioProfesores" element={<FormularioProfesores notificacion={this.notificacion} />} />
            {/* Rutas de Cursos */}
            <Route path="/Cursos" element={<DatosCursos notificacion={this.notificacion} NoModal={this.state.NoModal} />} />
            <Route path="/FormularioCursos" element={<FormularioCursos notificacion={this.notificacion}  />} />
          </Routes>
        </div>
      </React.Fragment>
    );
  }
}

// Envolvemos la clase con el Router Hook Wrapper
const AppWithRouter = withRouter(App);

// Exportamos el Router que contiene a la aplicación envuelta
export default function Main() {
  return (
    <Router>
      <AppWithRouter />
    </Router>
  );
}