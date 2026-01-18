export const SoloLetras = (texto) => {
    let NomApeRegex = /^[a-zA-Z\s]*$/;
    return NomApeRegex.test(texto);
  }
 
export const SoloNumeros = (texto) => {
    let NomApeRegex = /^[0-9]*$/;
    return NomApeRegex.test(texto);
  }