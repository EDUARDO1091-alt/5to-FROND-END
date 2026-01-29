export const validarSoloLetras = (texto) => {
    return texto.replace(/[^a-zA-ZáéíóúñÁÉÍÓÚÑ\s]/g, '');
};

export const validarSoloNumeros = (texto) => {
    return texto.replace(/[^0-9]/g, '');
};

// Aliases for compatibility or specific sanitizers
export const validarTelefono = (texto) => texto.replace(/\D/g, '');
export const validarCorreo = (texto) => texto; // No sanitization for email typically, just validation
export const validarPassword = (texto) => texto;

// Bool verifiers
export const verificarSoloLetras = (texto) => {
    return /^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]+$/.test(texto);
};

export const verificarSoloNumeros = (texto) => {
    return /^[0-9]+$/.test(texto);
};

export const verificarCorreo = (texto) => {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(texto);
};

export const verificarTelefono = (texto) => {
    return /^\d{10}$/.test(texto);
};

// Legacy support (Adapters)
export const SoloLetras = (texto) => verificarSoloLetras(texto);
export const SoloNumeros = (texto) => verificarSoloNumeros(texto);
export const soloLetras = (texto) => {
    if (! verificarSoloLetras(texto)) {
        throw new Error("El campo solo debe contener letras.");
    }
};
export const validarTexto = (texto) => verificarSoloLetras(texto); // Adapter for estudiantes
