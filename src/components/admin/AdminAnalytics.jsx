import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Alert
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  People,
  Book,
  Visibility,
  Timeline
} from "@mui/icons-material";
import { API_BASE_URL } from "../../config/api";

/**
 * Componente de Analíticas para el panel de administración
 * Muestra estadísticas y gráficos relacionados con el uso de la plataforma
 */
function AdminAnalytics() {
  // Estado para almacenar los datos de analíticas
  const [analytics, setAnalytics] = useState({
    readingStats: [],
    userGrowth: [],
    bookPopularity: [],
    monthlyActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Función para obtener los datos de la API
  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("adminToken")}`,
          "Content-Type": "application/json"
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        setError("Error al cargar las analíticas");
      }
    } catch (err) {
      console.error("Error fetching analytics:", err);
      setError("Error de conexión al servidor");
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos cuando el componente se monta
  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Datos de ejemplo para demostración (se usarían datos reales de la API en producción)
  const sampleReadingStats = [
    { name: "Enero", lecturas: 45, usuarios: 12 },
    { name: "Febrero", lecturas: 67, usuarios: 18 },
    { name: "Marzo", lecturas: 89, usuarios: 25 },
    { name: "Abril", lecturas: 123, usuarios: 32 },
    { name: "Mayo", lecturas: 156, usuarios: 41 },
    { name: "Junio", lecturas: 198, usuarios: 48 }
  ];

  const sampleBookPopularity = [
    { name: "El Principito", value: 45, color: "#e50914" },
    { name: "Don Quijote", value: 32, color: "#ff6b6b" },
    { name: "Cien Años de Soledad", value: 28, color: "#4ecdc4" },
    { name: "1984", value: 38, color: "#45b7d1" },
    { name: "Otros", value: 57, color: "#96ceb4" }
  ];

  const sampleUserGrowth = [
    { month: "Ene", usuarios: 10 },
    { month: "Feb", usuarios: 25 },
    { month: "Mar", usuarios: 45 },
    { month: "Abr", usuarios: 68 },
    { month: "May", usuarios: 96 },
    { month: "Jun", usuarios: 127 }
  ];

  // Colores para los gráficos
  const COLORS = ["#e50914", "#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4"];

  // Componente de tarjeta de estadística
  const StatCard = ({ title, value, change, icon, color = "#e50914" }) => (
    <Card sx={{ 
      backgroundColor: "rgba(0,0,0,0.8)", 
      border: "1px solid rgba(229, 9, 20, 0.3)",
      height: "100%"
    }}>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box>
            <Typography color="rgba(255,255,255,0.7)" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" color="white" gutterBottom>
              {value}
            </Typography>
            {change && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {change > 0 ? (
                  <TrendingUp sx={{ color: "#4caf50", fontSize: 20 }} />
                ) : (
                  <TrendingDown sx={{ color: "#f44336", fontSize: 20 }} />
                )}
                <Typography 
                  variant="body2" 
                  color={change > 0 ? "#4caf50" : "#f44336"}
                >
                  {Math.abs(change)}% vs mes anterior
                </Typography>
              </Box>
            )}
          </Box>
          <Box sx={{ color, opacity: 0.8 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  // Mostrar indicador de carga mientras se obtienen los datos
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <Typography variant="h6" color="white">Cargando analíticas...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" color="white" gutterBottom>
        Analíticas y Reportes
      </Typography>

      {/* Mostrar errores si los hay */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Tarjetas de estadísticas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Lecturas Totales"
            value="2,847"
            change={12.5}
            icon={<Book sx={{ fontSize: 40 }} />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Usuarios Activos"
            value="456"
            change={8.2}
            icon={<People sx={{ fontSize: 40 }} />}
            color="#4caf50"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Páginas Leídas"
            value="18,923"
            change={-2.1}
            icon={<Visibility sx={{ fontSize: 40 }} />}
            color="#ff9800"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tiempo Promedio"
            value="42 min"
            change={5.7}
            icon={<Timeline sx={{ fontSize: 40 }} />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3}>
        {/* Gráfico de lecturas mensuales */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ 
            backgroundColor: "rgba(0,0,0,0.8)", 
            border: "1px solid rgba(229, 9, 20, 0.3)",
            p: 3
          }}>
            <Typography variant="h6" color="white" gutterBottom>
              Actividad de Lectura Mensual
            </Typography>
            <Box sx={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={sampleReadingStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: "white" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.3)" }}
                  />
                  <YAxis 
                    tick={{ fill: "white" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.3)" }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#141414", 
                      border: "1px solid #e50914",
                      borderRadius: "8px",
                      color: "white"
                    }}
                  />
                  <Bar dataKey="lecturas" fill="#e50914" />
                  <Bar dataKey="usuarios" fill="#4caf50" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Gráfico circular de popularidad de libros */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ 
            backgroundColor: "rgba(0,0,0,0.8)", 
            border: "1px solid rgba(229, 9, 20, 0.3)",
            p: 3
          }}>
            <Typography variant="h6" color="white" gutterBottom>
              Libros Más Populares
            </Typography>
            <Box sx={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={sampleBookPopularity}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {sampleBookPopularity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#141414", 
                      border: "1px solid #e50914",
                      borderRadius: "8px",
                      color: "white"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Gráfico de crecimiento de usuarios */}
        <Grid item xs={12}>
          <Paper sx={{ 
            backgroundColor: "rgba(0,0,0,0.8)", 
            border: "1px solid rgba(229, 9, 20, 0.3)",
            p: 3
          }}>
            <Typography variant="h6" color="white" gutterBottom>
              Crecimiento de Usuarios
            </Typography>
            <Box sx={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={sampleUserGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: "white" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.3)" }}
                  />
                  <YAxis 
                    tick={{ fill: "white" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.3)" }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#141414", 
                      border: "1px solid #e50914",
                      borderRadius: "8px",
                      color: "white"
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="usuarios" 
                    stroke="#e50914" 
                    strokeWidth={3}
                    dot={{ fill: "#e50914", strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabla de estadísticas adicionales */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ 
            backgroundColor: "rgba(0,0,0,0.8)", 
            border: "1px solid rgba(229, 9, 20, 0.3)",
            p: 3
          }}>
            <Typography variant="h6" color="white" gutterBottom>
              Métricas de Engagement
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Tasa de Finalización</Typography>
                <Typography color="white" fontWeight="bold">78.5%</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Tiempo Promedio por Sesión</Typography>
                <Typography color="white" fontWeight="bold">42 min</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Usuarios Activos Diarios</Typography>
                <Typography color="white" fontWeight="bold">156</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Retención 7 días</Typography>
                <Typography color="white" fontWeight="bold">65.2%</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ 
            backgroundColor: "rgba(0,0,0,0.8)", 
            border: "1px solid rgba(229, 9, 20, 0.3)",
            p: 3
          }}>
            <Typography variant="h6" color="white" gutterBottom>
              Top Géneros
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Ficción Clásica</Typography>
                <Typography color="white" fontWeight="bold">45%</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Literatura Infantil</Typography>
                <Typography color="white" fontWeight="bold">28%</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Ciencia Ficción</Typography>
                <Typography color="white" fontWeight="bold">15%</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography color="rgba(255,255,255,0.7)">Drama</Typography>
                <Typography color="white" fontWeight="bold">12%</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminAnalytics;
