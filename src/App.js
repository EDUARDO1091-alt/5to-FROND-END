import React from "react";
import "./css/App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import DatosUsuarios from "./components/usuarios/DatosUsuarios";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import DatosExposiciones from "./components/exposiciones/DatosExposiciones";
import Nuevo from "./components/exposiciones/Nuevo";
import Editar from "./components/exposiciones/Editar";

class App extends React.Component {
  notificacion = (mensaje) => {
    const parrafo = document.createElement("P"); //Crea un párrafo
    parrafo.textContent = mensaje; //Asigna texto al párrafo
    //agregar el css que he quitado en App.ccs
    parrafo.style.backgroundColor = "#abc8e5";
    parrafo.style.border = "1px solid #1862eb";
    parrafo.style.padding = "10px";
    parrafo.style.borderRadius = "8px";
    parrafo.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.1)";
    document.querySelector(".notificacion").appendChild(parrafo); //Agregamos a la notificacion un elemento hijo(parrafo)
    setTimeout(() => {
      //Quitar el párrafo después de unos segundos
      parrafo.remove();
    }, 3000);
  };

  render() {
    return (
      <div className="App">
        <div className="notificacion"></div>
        <Router>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route
              path="/datosusuarios"
              element={<DatosUsuarios notificacion={this.notificacion} />}
            />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/datosexposiciones" element={<DatosExposiciones />} />
            <Route path="/exposiciones/nuevo" element={<Nuevo />} />
            <Route path="/exposiciones/editar/:id" element={<Editar />} />
          </Routes>
        </Router>
      </div>
    );
  }
}

export default App;
