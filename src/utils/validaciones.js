
// Elimina todo lo que NO sea letras o espacios (Permite tildes y ñ)
export const validarSoloLetras = (texto) => {
    return texto.replace(/[^a-zA-ZáéíóúñÁÉÍÓÚÑ\s]/g, '');
};

// Elimina todo lo que NO sea números
export const validarSoloNumeros = (texto) => {
    return texto.replace(/[^0-9]/g, '');
};

// Elimina todo lo que no sea número (útil para inputs de teléfono)
export const validarTelefono = (texto) => {
    return texto.replace(/\D/g, '');
};

// Retorna el texto tal cual (placeholder por si se requiere lógica futura)
export const validarCorreo = (texto) => texto.trim();
export const validarPassword = (texto) => texto.trim();

/**
 * VALIDATORS (Verificadores)
 * Usar al enviar el formulario (onSubmit) o en onBlur para mostrar errores.
 * Retornan true (válido) o false (inválido).
 */

// Verifica que solo haya letras y espacios
export const verificarSoloLetras = (texto) => {
    return /^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]+$/.test(texto);
};

// Verifica que solo haya números
export const verificarSoloNumeros = (texto) => {
    return /^[0-9]+$/.test(texto);
};

// Verifica formato de correo estándar
export const verificarCorreo = (texto) => {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(texto);
};

// Verifica que sea un número de 10 dígitos
export const verificarTelefono = (texto) => {
    return /^\d{10}$/.test(texto);
};

// Verifica longitud de contraseña (ej: entre 8 y 20 caracteres)
export const verificarPassword = (texto) => {
    return texto.length >= 8 && texto.length <= 20;
};

/**
 * ADAPTERS (Compatibilidad Legacy)
 * Mantienen el soporte para el código antiguo si copiaste algo de otro proyecto.
 */

export const SoloLetras = (texto) => verificarSoloLetras(texto);
export const SoloNumeros = (texto) => verificarSoloNumeros(texto);

// Versión que lanza error (Usada en algunos formularios antiguos)
export const soloLetras = (texto) => {
    if (!verificarSoloLetras(texto)) {
        throw new Error("El campo solo debe contener letras.");
    }
};

// Alias para validación genérica
export const validarTexto = (texto) => verificarSoloLetras(texto);