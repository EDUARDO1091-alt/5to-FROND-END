import React, { useEffect, useState } from 'react';
import { urlApi } from "../services/apirest";
import axios from "axios";
import { Link } from "react-router-dom";
import "../css/App.css"; // Ensure standard styles are applied

function Dashboard() {
    const [stats, setStats] = useState({
        estudiantes: 0,
        profesores: 0,
        cursos: 0,
        inscripciones: 0
    });
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem("token"));

    useEffect(() => {
        const fetchData = async () => {
            try {
                const headers = { Authorization: `Bearer ${token}` };

                // We request limits=1 to potentially use totalPages as count if 'total' field is missing.
                // For endpoints that don't support limit param, we rely on 'total' or 'totalPages' * default_limit (approx) if needed.
                // Assuming standard field 'total' is best.
                const requests = [
                    axios.get(`${urlApi}estudiantes?limit=1`, { headers }),
                    axios.get(`${urlApi}profesores?limit=1`, { headers }),
                    axios.get(`${urlApi}cursos?limit=1`, { headers }),
                    axios.get(`${urlApi}inscripciones?limit=1`, { headers })
                ];

                const [estudiantesRes, profesoresRes, cursosRes, inscripcionesRes] = await Promise.all(requests);

                // Helper to extract total. Prioritize 'total', then 'totalPages' if we sent limit=1
                const getCount = (res) => {
                    const data = res.data;
                    if (typeof data.total !== 'undefined') return data.total;
                    // Fallback: if we assume limit=1, then totalPages ~= total records
                    if (data.totalPages) return data.totalPages;
                    if (Array.isArray(data)) return data.length;
                    if (Array.isArray(data.data)) return data.data.length;
                    return 0;
                };

                setStats({
                    estudiantes: getCount(estudiantesRes),
                    profesores: getCount(profesoresRes),
                    cursos: getCount(cursosRes),
                    inscripciones: getCount(inscripcionesRes)
                });
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    const cardStyles = [
        { title: "Estudiantes", count: stats.estudiantes, icon: "bi-people-fill", color: "from-blue-500 to-indigo-600", link: "/estudiantes" },
        { title: "Profesores", count: stats.profesores, icon: "bi-person-badge-fill", color: "from-emerald-500 to-teal-600", link: "/profesores" },
        { title: "Cursos", count: stats.cursos, icon: "bi-book-half", color: "from-orange-500 to-amber-600", link: "/cursos" },
        { title: "Inscripciones", count: stats.inscripciones, icon: "bi-journal-check", color: "from-pink-500 to-rose-600", link: "/Inscripciones" }
    ];

    return (
        <div className="container mt-4 fade-in">
            <h1 className="mb-5 text-3xl font-bold text-gray-800">Panel de Control</h1>

            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {cardStyles.map((card, index) => (
                        <div className="col-12 col-md-6 col-lg-3" key={index}>
                            <div className="card h-100 border-0 shadow-sm hover-scale text-white" 
                                 style={{ 
                                     background: `linear-gradient(135deg, ${getColorHex(index)})`, 
                                     borderRadius: '16px',
                                     cursor: 'pointer',
                                     transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                                 }}
                            >
                                <div className="card-body d-flex flex-column justify-content-between p-4">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <h5 className="card-title text-uppercase opacity-75 fw-bold mb-1" style={{ fontSize: '0.85rem' }}>{card.title}</h5>
                                            <h2 className="display-4 fw-bold mb-0">{card.count}</h2>
                                        </div>
                                        <div className="icon-box rounded-circle bg-white bg-opacity-25 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                                            <i className={`bi ${card.icon} fs-3 text-white`}></i>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <span className="badge bg-white bg-opacity-20 fw-normal">
                                            <i className="bi bi-arrow-right-short me-1"></i>
                                            Ver detalles
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            <div className="row mt-5">
                <div className="col-12">
                    <div className="card border-0 shadow-sm p-4">
                        <h4 className="mb-3 text-secondary">Acciones Rápidas</h4>
                        <div className="d-flex gap-3 flex-wrap">
                            <button className="btn btn-outline-primary rounded-pill px-4">
                                <i className="bi bi-person-plus me-2"></i> Nuevo Estudiante
                            </button>
                            <button className="btn btn-outline-success rounded-pill px-4">
                                <i className="bi bi-journal-plus me-2"></i> Nueva Inscripción
                            </button>
                            <button className="btn btn-outline-warning rounded-pill px-4">
                                <i className="bi bi-bookmark-plus me-2"></i> Nuevo Curso
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper to map index to hardcoded nice colors since we can't fully rely on Tailwind classes if they aren't set up
function getColorHex(index) {
    const colors = [
        '#4f46e5, #818cf8', // Indigo
        '#059669, #34d399', // Emerald
        '#d97706, #fbbf24', // Amber
        '#db2777, #f472b6'  // Pink
    ];
    return colors[index % colors.length];
}

export default Dashboard;