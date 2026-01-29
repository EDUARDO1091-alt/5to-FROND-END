const validacionNombre = (texto) => {
  const regex = /^[A-ZÑa-zñáéíóúÁÉÍÓÚ'° ]+$/;
  return (
    typeof texto === "string" &&
    texto.trim().length > 0 &&
    regex.test(texto.trim())
  );
};

export const validacionTexto = validacionNombre;

export const validacionID = (valor) => {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 && num < 100;
};

/* 🔹 Validación base de fecha */
export const validacionFecha = (fecha) => {
  if (typeof fecha !== "string" || fecha.trim().length === 0) return false;
  const date = new Date(fecha + "T00:00:00");
  return !isNaN(date.getTime());
};

/* 🔹 Fecha inicio (HOY o FUTURA) */
export const validacionFechaInicio = (fechaInicio) => {
  if (!validacionFecha(fechaInicio)) return false;

  const inicio = new Date(fechaInicio + "T00:00:00");
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return inicio >= hoy;
};

/* 🔹 Fecha fin (≥ inicio) */
export const validacionFechaFin = (fechaInicio, fechaFin) => {
  if (!validacionFecha(fechaInicio) || !validacionFecha(fechaFin)) return false;

  const inicio = new Date(fechaInicio + "T00:00:00");
  const fin = new Date(fechaFin + "T00:00:00");

  return fin >= inicio;
};

