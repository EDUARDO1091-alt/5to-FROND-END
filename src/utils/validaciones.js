export const SoloLetras = (texto) => {
    let NomApeRegex = /^[a-zA-Z\s]*$/;
    return NomApeRegex.test(texto);
  }
 
export const SoloNumeros = (texto) => {
    let NomApeRegex = /^[0-9]*$/;
    return NomApeRegex.test(texto);
  }

  // Sandro
  export const soloLetras = (cadena) => {
  if (!/^[a-zA-Z\s]+$/.test(cadena)) {
    throw new Error('Solo se permiten letras y espacios en el nombre y la descripción.');
  }
};