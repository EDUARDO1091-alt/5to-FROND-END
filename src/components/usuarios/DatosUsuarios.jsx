import React, { useState, useEffect } from "react";
// Eliminé useNavigate porque no se usaba
import { apiUrl } from "../../services/apirest";
import axios from "axios";
import { confirm } from "../Confirmation";
import FormularioUsuarios from "./FormularioUsuarios";
import Header from "../Header";

const DatosUsuarios = () => {
  // --- ESTADOS ---
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(false);

  // Estados para el Modal
  const [mostrarModal, setMostrarModal] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

  // Estados para Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [registrosPorPagina] = useState(20);

  // --- CARGAR DATOS ---
  const cargarDatos = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const url = apiUrl + "usuarios";
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data.data || response.data;
      setRegistros(data);
    } catch (error) {
      console.error("Error de conexión", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // --- MANEJADORES DEL MODAL ---
  const mostrarModalNuevo = () => {
    setUsuarioSeleccionado(null);
    setMostrarModal(true);
  };

  const mostrarModalEditar = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setUsuarioSeleccionado(null);
  };

  const alGuardar = () => {
    cargarDatos();
    cerrarModal();
  };

  // --- ELIMINAR ---
  const eliminar = async (id, nombre) => {
    if (await confirm("¿Desea eliminar el usuario " + nombre + "?")) {
      const token = localStorage.getItem("token");
      const url = apiUrl + "usuarios/" + id;
      try {
        await axios.delete(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        cargarDatos();
      } catch (error) {
        console.error("Error al eliminar", error);
        alert("No se pudo eliminar el registro");
      }
    }
  };

  // --- LÓGICA DE PAGINACIÓN ---
  const indexOfLastRegistro = currentPage * registrosPorPagina;
  const indexOfFirstRegistro = indexOfLastRegistro - registrosPorPagina;
  const registrosActuales = registros.slice(
    indexOfFirstRegistro,
    indexOfLastRegistro
  );
  const totalPaginas = Math.ceil(registros.length / registrosPorPagina);

  const paginaSiguiente = () => {
    if (currentPage < totalPaginas) setCurrentPage(currentPage + 1);
  };

  const paginaAnterior = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  // --- RENDERIZADO (CORREGIDO) ---
  // Aquí quitamos "renderMatches() {" y dejamos solo el return directo
  return (
    <div>
      <Header />
      <div className="container position-relative">
        <div className="col-12 mt-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h1>Datos de Galaxias</h1>
            <button className="btn btn-success" onClick={mostrarModalNuevo}>
              Nuevo registro
            </button>
          </div>

          <div className="table-responsive">
            <table className="table table-hover table-striped">
              <thead className="table-dark">
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Usuario</th>
                  <th scope="col">Nombre</th>
                  <th scope="col">Correo</th>
                  <th scope="col">Rol</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center">
                      Cargando datos...
                    </td>
                  </tr>
                ) : registrosActuales.length > 0 ? (
                  registrosActuales.map((value, index) => (
                    <tr key={index}>
                      <th scope="row">{value.usu_id}</th>
                      <td>{value.usu_usuario}</td>
                      <td>{value.usu_nombre}</td>
                      <td>{value.usu_correo}</td>
                      <td>{value.usu_rol}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-link p-0"
                            onClick={() => mostrarModalEditar(value)}
                            title="Editar"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#007aff"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" />
                              <path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" />
                              <path d="M16 5l3 3" />
                            </svg>
                          </button>

                          <button
                            className="btn btn-link p-0"
                            onClick={() =>
                              eliminar(value.usu_id, value.usu_nombre)
                            }
                            title="Eliminar"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#ff2d55"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 7l16 0" />
                              <path d="M10 11l0 6" />
                              <path d="M14 11l0 6" />
                              <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                              <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No se encontraron registros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {registros.length > registrosPorPagina && (
            <nav className="d-flex justify-content-end align-items-center mt-3">
              <span className="me-3">
                Página {currentPage} de {totalPaginas}
              </span>
              <ul className="pagination mb-0">
                <li
                  className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                >
                  <button className="page-link" onClick={paginaAnterior}>
                    &laquo; Anterior
                  </button>
                </li>
                <li
                  className={`page-item ${
                    currentPage === totalPaginas ? "disabled" : ""
                  }`}
                >
                  <button className="page-link" onClick={paginaSiguiente}>
                    Siguiente &raquo;
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>

        {/* MODAL */}
        {mostrarModal && (
          <div className="modal-overlay" style={modalStyles.overlay}>
            <div className="modal-content" style={modalStyles.content}>
              <FormularioUsuarios
                usuarioAEditar={usuarioSeleccionado}
                onClose={cerrarModal}
                onGuardar={alGuardar}
                notificacion={(msg) => alert(msg)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ESTILOS ventana modal
const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  content: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "8px",
    maxWidth: "500px",
    width: "90%",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
};

export default DatosUsuarios;