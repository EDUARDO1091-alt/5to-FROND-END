import React, { useEffect, useState } from 'react';
import { urlApi } from "../services/apirest";
import axios from "axios";
import { Link } from "react-router-dom";
import "../css/App.css";

function Dashboard() {
    // 1. Estado adaptado a tus entidades
    const [stats, setStats] = useState({
        usuarios: 0,
        artistas: 0,
        salas: 0,
        exposiciones: 0
    });
    
    const [recentData, setRecentData] = useState({
        usuarios: [],
        artistas: [],
        salas: [],
        exposiciones: []
    });

    // Controla qué vista está activa
    const [activeTab, setActiveTab] = useState('exposiciones');

    const [loading, setLoading] = useState(true);
    const [token] = useState(localStorage.getItem("token"));

    useEffect(() => {
        const fetchData = async () => {
            try {
                const headers = { Authorization: `Bearer ${token}` };

                // 2. Fetch de estadísticas (Totales) y Datos Recientes
                // Usamos limit=5 para traer los recientes y aprovechamos el totalItems de la respuesta para el contador
                const requests = [
                    axios.get(`${urlApi}usuarios?page=1&limit=5`, { headers }),
                    axios.get(`${urlApi}artistas?page=1&limit=5`, { headers }),
                    axios.get(`${urlApi}salas?page=1&limit=5`, { headers }),
                    axios.get(`${urlApi}exposiciones?page=1&limit=5`, { headers }),
                ];

                const [resUsu, resArt, resSal, resExp] = await Promise.all(requests);

                // Helper para obtener el total (asumiendo que tu API devuelve totalItems)
                const getTotal = (res) => res.data.totalItems || res.data.totalPages || 0;
                const getData = (res) => res.data.data || [];

                setStats({
                    usuarios: getTotal(resUsu),
                    artistas: getTotal(resArt),
                    salas: getTotal(resSal),
                    exposiciones: getTotal(resExp)
                });

                setRecentData({
                    usuarios: getData(resUsu),
                    artistas: getData(resArt),
                    salas: getData(resSal),
                    exposiciones: getData(resExp)
                });

            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    // 3. Configuración de Tarjetas (Iconos de Museo)
    const statsCards = [
        { 
            key: 'usuarios',
            title: "Usuarios", 
            count: stats.usuarios, 
            icon: "bi-people-fill", 
            link: "/datosusuarios",
            gradient: "card-gradient-0"
        },
        { 
            key: 'artistas',
            title: "Artistas", 
            count: stats.artistas, 
            icon: "bi-palette-fill", // Icono de paleta de arte
            link: "/artistas",
            gradient: "card-gradient-1"
        },
        { 
            key: 'salas',
            title: "Salas", 
            count: stats.salas, 
            icon: "bi-building-fill", // Icono de edificio/sala
            link: "/salas",
            gradient: "card-gradient-2" 
        },
        { 
            key: 'exposiciones',
            title: "Exposiciones", 
            count: stats.exposiciones, 
            icon: "bi-easel-fill", // Icono de cuadro/exposición
            link: "/exposiciones",
            gradient: "card-gradient-3"
        }
    ];

    // 4. Renderizado de Tablas adaptado a tus campos
    const renderTableContent = () => {
        const data = recentData[activeTab];
        let headers = [];
        let rows = [];

        switch (activeTab) {
            case 'usuarios':
                headers = ['Usuario', 'Nombre', 'Correo', 'Rol'];
                rows = data.map((item, idx) => (
                    <tr key={idx} className="fade-in">
                         <td className="px-4 py-3">
                            <div className="d-flex align-items-center">
                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                                    <span className="fw-bold">{item.usu_usuario ? item.usu_usuario.charAt(0).toUpperCase() : '-'}</span>
                                </div>
                                <span className="fw-bold text-dark">{item.usu_usuario}</span>
                            </div>
                        </td>
                        <td className="py-3">{item.usu_nombre}</td>
                        <td className="py-3 text-muted">{item.usu_correo}</td>
                        <td className="px-4 py-3 text-end">
                            <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill px-3">{item.usu_rol}</span>
                        </td>
                    </tr>
                ));
                break;

            case 'artistas':
                headers = ['Nombre Artístico', 'País', 'Estilo', 'ID'];
                rows = data.map((item, idx) => (
                    <tr key={idx} className="fade-in">
                        <td className="px-4 py-3">
                            <div className="d-flex align-items-center">
                                <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                                    <i className="bi bi-brush"></i>
                                </div>
                                <span className="fw-bold text-dark">{item.art_nombre}</span>
                            </div>
                        </td>
                        <td className="py-3">{item.art_pais}</td>
                        <td className="py-3">
                            <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25">{item.art_estilo}</span>
                        </td>
                        <td className="px-4 py-3 text-end">{item.art_id}</td>
                    </tr>
                ));
                break;

            case 'salas':
                headers = ['Nombre', 'Tipo', 'Capacidad', 'Estado'];
                 rows = data.map((item, idx) => (
                    <tr key={idx} className="fade-in">
                        <td className="px-4 py-3">
                             <div className="d-flex align-items-center">
                                <div className="bg-warning bg-opacity-10 text-warning rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                                    <i className="bi bi-door-open"></i>
                                </div>
                                <span className="fw-bold text-dark">{item.sal_nombre}</span>
                            </div>
                        </td>
                        <td className="py-3">{item.sal_tipo}</td>
                        <td className="py-3 text-muted">{item.sal_capacidad} pers.</td>
                        <td className="px-4 py-3 text-end">
                            <span className={`badge ${item.sal_estado === 'Disponible' ? 'bg-success' : 'bg-danger'} bg-opacity-75 rounded-pill px-3`}>
                                {item.sal_estado}
                            </span>
                        </td>
                    </tr>
                ));
                break;

            case 'exposiciones':
            default:
                headers = ['Exposición', 'Tema', 'Fecha Inicio', 'Sala ID'];
                rows = data.map((item, idx) => (
                    <tr key={idx} className="fade-in">
                        <td className="px-4 py-3">
                            <div className="d-flex align-items-center">
                                <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                                    <i className="bi bi-image"></i>
                                </div>
                                <div>
                                    <div className="fw-bold text-dark">{item.exp_nombre}</div>
                                </div>
                            </div>
                        </td>
                        <td className="py-3">
                            <span className="badge bg-light text-dark border border-secondary border-opacity-25 fw-normal px-3 py-2 rounded-pill">
                                {item.exp_tema || 'General'}
                            </span>
                        </td>
                        <td className="py-3 text-muted">
                            <i className="bi bi-calendar-event me-2"></i>
                            {item.exp_fecha_inicio ? item.exp_fecha_inicio.split('T')[0] : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-end">
                            {item.sal_id}
                        </td>
                    </tr>
                ));
                break;
        }

        return { headers, rows };
    };

    const tableContent = renderTableContent();

    return (
        <div className="container-fluid px-4 mt-4 fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="text-3xl font-bold text-gray-800" style={{color: '#2c3e50'}}>Panel de Control - Museo</h1>
                <span className="text-muted">{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Estilos CSS Inline para los gradientes de las tarjetas */}
            <style>
                {`
                    .card-gradient-0 { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important; }
                    .card-gradient-1 { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%) !important; }
                    .card-gradient-2 { background: linear-gradient(135deg, #ff9966 0%, #ff5e62 100%) !important; }
                    .card-gradient-3 { background: linear-gradient(135deg, #F093FB 0%, #F5576C 100%) !important; }
                    .card-active-ring { ring: 4px solid rgba(79, 70, 229, 0.4); transform: translateY(-5px); }
                `}
            </style>

            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            ) : (
                <>
                    {/* Fila de Tarjetas de Estadísticas */}
                    <div className="row g-4 mb-5">
                        {statsCards.map((card, index) => (
                            <div className="col-12 col-md-6 col-xl-3" key={index}>
                                <div 
                                    className={`card border-0 shadow-lg text-white h-100 ${card.gradient} ${activeTab === card.key ? 'card-active-ring' : ''}`} 
                                    onClick={() => setActiveTab(card.key)}
                                     style={{ 
                                         borderRadius: '20px',
                                         overflow: 'hidden',
                                         transition: 'all 0.3s ease',
                                         cursor: 'pointer'
                                     }}
                                     onMouseEnter={(e) => {
                                         if(activeTab !== card.key) e.currentTarget.style.transform = 'translateY(-5px)';
                                     }}
                                     onMouseLeave={(e) => {
                                         if(activeTab !== card.key) e.currentTarget.style.transform = 'translateY(0)';
                                     }}
                                >
                                    <div className="card-body p-4 position-relative">
                                        <div className="d-flex justify-content-between align-items-start z-1 position-relative">
                                            <div>
                                                <h6 className="text-uppercase mb-1" style={{ fontSize: '0.8rem', letterSpacing: '1px', opacity: 0.9 }}>{card.title}</h6>
                                                <h3 className="display-5 fw-bold mb-0">{card.count}</h3>
                                            </div>
                                            <div className="p-3 bg-white bg-opacity-25 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '60px', height: '60px' }}>
                                                <i className={`bi ${card.icon} fs-2 text-white`}></i>
                                            </div>
                                        </div>
                                        <div className="position-absolute" style={{
                                            bottom: '-20px', right: '-20px', width: '120px', height: '120px',
                                            background: 'rgba(255,255,255,0.1)', borderRadius: '50%'
                                        }}></div>
                                        
                                        <div className="mt-4 pt-3 border-top border-white border-opacity-25 z-1 position-relative">
                                            <Link 
                                                to={card.link} 
                                                onClick={(e) => e.stopPropagation()} 
                                                className="text-white text-decoration-none d-flex align-items-center" 
                                                style={{ fontSize: '0.9rem' }}
                                            >
                                                Ver detalles <i className="bi bi-arrow-right ms-2"></i>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="row g-4">
                        {/* Tabla Dinámica de Recientes */}
                        <div className="col-12 col-xl-8">
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-header bg-white border-0 py-3 px-4 rounded-top-4 d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-bold text-dark text-capitalize">
                                        <i className="bi bi-clock-history me-2 text-primary"></i>
                                        {activeTab} Recientes
                                    </h5>
                                    {/* Link dinámico basado en la tab activa */}
                                    <Link to={`/${activeTab === 'usuarios' ? 'datosusuarios' : activeTab}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">Ver Todos</Link>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle mb-0">
                                            <thead className="bg-light text-secondary">
                                                <tr>
                                                    {tableContent.headers.map((header, i) => (
                                                        <th key={i} className={`border-0 ${i === 0 || i === tableContent.headers.length -1 ? 'px-4' : ''} ${i === tableContent.headers.length -1 ? 'text-end' : ''}`}>
                                                            {header}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {tableContent.rows.length > 0 ? (
                                                    tableContent.rows
                                                ) : (
                                                    <tr>
                                                        <td colSpan={tableContent.headers.length} className="text-center py-5 text-muted">
                                                            No hay registros recientes de {activeTab}
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Acciones Rápidas (Accesos directos) */}
                        <div className="col-12 col-xl-4">
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-header bg-white border-0 py-3 px-4 rounded-top-4">
                                    <h5 className="mb-0 fw-bold text-dark"><i className="bi bi-lightning-charge me-2 text-warning"></i>Acciones Rápidas</h5>
                                </div>
                                <div className="card-body p-4">
                                    <div className="d-grid gap-3">
                                        <button className="btn btn-outline-primary border-2 py-3 rounded-3 d-flex align-items-center justify-content-between hover-scale group" 
                                            onClick={() => window.location.href='/artistas'}>
                                            <span className="fw-semibold d-flex align-items-center"><i className="bi bi-palette me-3 fs-5"></i>Gestionar Artistas</span>
                                            <i className="bi bi-chevron-right small text-muted"></i>
                                        </button>
                                        <button className="btn btn-outline-success border-2 py-3 rounded-3 d-flex align-items-center justify-content-between hover-scale"
                                            onClick={() => window.location.href='/exposiciones'}>
                                            <span className="fw-semibold d-flex align-items-center"><i className="bi bi-easel me-3 fs-5"></i>Nueva Exposición</span>
                                            <i className="bi bi-chevron-right small text-muted"></i>
                                        </button>
                                        <button className="btn btn-outline-warning border-2 py-3 rounded-3 d-flex align-items-center justify-content-between hover-scale"
                                            onClick={() => window.location.href='/salas'}>
                                            <span className="fw-semibold d-flex align-items-center"><i className="bi bi-building me-3 fs-5"></i>Ver Salas</span>
                                            <i className="bi bi-chevron-right small text-muted"></i>
                                        </button>
                                        <button className="btn btn-outline-info border-2 py-3 rounded-3 d-flex align-items-center justify-content-between hover-scale"
                                            onClick={() => window.location.href='/datosusuarios'}>
                                            <span className="fw-semibold d-flex align-items-center"><i className="bi bi-people me-3 fs-5"></i>Ver Usuarios</span>
                                            <i className="bi bi-chevron-right small text-muted"></i>
                                        </button>
                                    </div>

                                    <div className="mt-5 p-4 bg-light rounded-4">
                                        <h6 className="fw-bold mb-3 d-flex align-items-center text-dark"><i className="bi bi-info-circle me-2 text-info"></i>Estado del Sistema</h6>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary small">API Museo</span>
                                            <span className="badge bg-success rounded-pill">En línea</span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary small">Base de Datos</span>
                                            <span className="badge bg-success rounded-pill">Conectada</span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="text-secondary small">Versión</span>
                                            <span className="text-muted small">v2.0.0</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;