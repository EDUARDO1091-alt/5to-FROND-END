import React from 'react';
import { Navbar, Container, Nav } from 'react-bootstrap';
import { NavLink, Link } from 'react-router-dom';
import '../css/App.css'; 

export default function Navigation() {
  return (
    <Navbar expand="lg" className="glass-navbar" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/Dashboard" className="brand-text">
          DashBoard
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/Inscripciones" className="nav-link-custom">
              Inscripciones
            </Nav.Link>
            <Nav.Link as={NavLink} to="/Profesores" className="nav-link-custom">
              Profesores
            </Nav.Link>
            <Nav.Link as={NavLink} to="/Estudiantes" className="nav-link-custom">
              Estudiantes
            </Nav.Link>
            <Nav.Link as={NavLink} to="/Cursos" className="nav-link-custom">
              Cursos
            </Nav.Link>
            
            
            
            <Nav.Link as={Link} to="/" className="nav-link-custom text-danger">
              Salir
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
