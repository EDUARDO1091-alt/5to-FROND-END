import React from "react";
import "./css/App.css";
import "bootstrap/dist/css/bootstrap.css";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, useParams } from "react-router-dom";

// --- IMPORTACIONES GENERALES ---
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Navigation from "./components/Navigation";

// --- IMPORTACIONES DE MÓDULOS DEL MUSEO ---

// 1. Usuarios
import DatosUsuarios from "./components/usuarios/DatosUsuarios"; // <--- CORREGIDO
import FormularioUsuarios from "./components/usuarios/FormularioUsuarios";

// 2. Artistas
import DatosArtistas from "./components/artistas/DatosArtistas";
import FormularioArtistas from "./components/artistas/FormularioArtistas";

// 3. Salas
import DatosSalas from "./components/salas/DatosSalas";
import FormularioSalas from "./components/salas/FormularioSalas";

// 4. Exposiciones
import DatosExposiciones from "./components/exposiciones/DatosExposiciones";
import FormularioExposiciones from "./components/exposiciones/FormularioExposiciones";


// Wrapper para pasarle hooks de Router a la Clase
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
  
  // Función para mostrar mensajes flotantes (Toast)
  notificacion = (mensaje, tipo = 'info') => {
    const parrafo = document.querySelector(".notificacion");
    if (parrafo) {
      parrafo.textContent = mensaje;
      parrafo.style.display = "block";
      
      // Estilos según el tipo de mensaje
      if (tipo === 'error') {
          parrafo.style.background = 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)'; // Rojo moderno
      } else {
          parrafo.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)'; // Verde moderno
      }

      setTimeout(() => {
        if (parrafo) parrafo.style.display = "none";
      }, 3000);
    }
  };

  render() {
    const { location } = this.props.router;
    // Ocultamos la barra de navegación si estamos en el Login ('/')
    const showNav = location.pathname !== '/';

    return (
      <React.Fragment>
        {showNav && <Navigation />}

        {/* Div oculto usado para mostrar notificaciones flotantes */}
        <div className="notificacion" style={{ 
            display: 'none', 
            position: 'fixed', 
            top: '80px', 
            right: '20px', 
            padding: '15px 25px', 
            color: 'white', 
            borderRadius: '10px', 
            zIndex: 9999,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            fontWeight: '500',
            animation: 'fadeIn 0.3s ease'
        }}></div>
        
        <div className={showNav ? "page-container" : "login-container"}>
          <Routes>
            {/* Ruta Principal */}
            <Route path="/" element={<Login />} />
            <Route path="/Dashboard" element={<Dashboard />} />
            
            {/* --- MÓDULO USUARIOS --- */}
            <Route path="/datosusuarios" element={<DatosUsuarios notificacion={this.notificacion} />} />
            <Route path="/formulariousuarios" element={<FormularioUsuarios notificacion={this.notificacion} />} />

            {/* --- MÓDULO ARTISTAS --- */}
            <Route path="/artistas" element={<DatosArtistas notificacion={this.notificacion} />} />
            <Route path="/formularioartistas" element={<FormularioArtistas notificacion={this.notificacion} />} />

            {/* --- MÓDULO SALAS --- */}
            <Route path="/salas" element={<DatosSalas notificacion={this.notificacion} />} />
            <Route path="/formulariosalas" element={<FormularioSalas notificacion={this.notificacion} />} />

            {/* --- MÓDULO EXPOSICIONES --- */}
            <Route path="/exposiciones" element={<DatosExposiciones notificacion={this.notificacion} />} />
            <Route path="/formularioexposiciones" element={<FormularioExposiciones notificacion={this.notificacion} />} />

          </Routes>
        </div>
      </React.Fragment>
    );
  }
}

// Envolvemos la clase con el Router Hook Wrapper
const AppWithRouter = withRouter(App);

export default function Main() {
  return (
    <Router>
      <AppWithRouter />
    </Router>
  );
}