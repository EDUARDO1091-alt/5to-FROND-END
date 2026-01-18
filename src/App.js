import React from "react";
import "./css/App.css";
import "bootstrap/dist/css/bootstrap.css";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import DatosInscripciones from "./components/DatosInscripciones";
import Login from "./components/Login";
import Editar from "./components/Editar";
import Nuevo from "./components/Nuevo";
import FormularioInscripciones from "./components/FormularioInscripciones";
import Navigation from "./components/Navigation";




function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const showNav = location.pathname !== '/';

  const notificacion = (mensaje) => {
    const parrafo = document.querySelector(".notificacion");
    if (parrafo) {
      parrafo.textContent = mensaje;
      parrafo.style.display = "block";
      setTimeout(() => {
        parrafo.remove();
      }, 3000);
    }
  };

  return (
    <React.Fragment>
      {showNav && <Navigation />}
      <div className="notificacion"></div>
      <div className={showNav ? "page-container" : "login-container"}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/Inscripciones" element={<DatosInscripciones notificacion={notificacion} />} />
          <Route path="/FormularioInscripciones" element={<FormularioInscripciones notificacion={notificacion} />} />
          <Route path="/Nuevo" element={<Nuevo />} />
          <Route path="/Editar/:id" element={<Editar />} />
        </Routes>
      </div>
    </React.Fragment>
  );
}

export default App;
