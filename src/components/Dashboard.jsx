import React from "react";
import Header from "./Header"; // Asegúrate de importar el Header

function Dashboard() {
  return (
    <div>
      <Header />
      <div className="container text-center mt-5">
        <h1>Contenido del Dashboard</h1>
      </div>
    </div>
  );
}

export default Dashboard;
