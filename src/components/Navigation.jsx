import React from 'react';
import { Navbar, Container, Nav } from 'react-bootstrap';
import { NavLink, Link } from 'react-router-dom';
import '../css/App.css'; 

export default function Navigation() {
  return (
    <Navbar expand="lg" className="glass-navbar" sticky="top">
      <Container>
        {/* Nombre de la App que lleva al inicio */}
        <Navbar.Brand as={Link} to="/Dashboard" className="brand-text">
          Museo Cultural
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            
            {/* Módulo Usuarios */}
            <Nav.Link as={NavLink} to="/datosusuarios" className="nav-link-custom">
              Usuarios
            </Nav.Link>

            {/* Módulo Artistas */}
            <Nav.Link as={NavLink} to="/artistas" className="nav-link-custom">
              Artistas
            </Nav.Link>

            {/* Módulo Salas */}
            <Nav.Link as={NavLink} to="/salas" className="nav-link-custom">
              Salas
            </Nav.Link>

            {/* Módulo Exposiciones */}
            <Nav.Link as={NavLink} to="/exposiciones" className="nav-link-custom">
              Exposiciones
            </Nav.Link>
            
            {/* Botón Salir */}
            <Nav.Link as={Link} to="/" className="nav-link-custom text-danger" style={{ marginLeft: '15px' }}>
              <i className="bi bi-box-arrow-right me-1"></i> Salir
            </Nav.Link>

          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}