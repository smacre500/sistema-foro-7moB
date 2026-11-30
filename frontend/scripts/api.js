import { estado } from './estado.js';

const URL_API = new URL('../../backend/', import.meta.url).href;

const rutas = {
    inicio: 'inicio.php',
    login: 'login.php',
    registro: 'registro.php',
    salir: 'salir.php',
    publicaciones: 'publicaciones.php',
    publicacion: 'publicacion.php',
    reportes: 'reportes.php',
    cambiar_clave: 'cambiar_clave.php',
    cambiar_correo: 'cambiar_correo.php',
    dar_baja: 'dar_baja.php',
    publicar: 'publicar.php',
    comentar: 'comentar.php',
    me_gusta: 'me_gusta.php',
    eliminar: 'eliminar.php',
    perfil: 'perfil.php',
    perfil_guardar: 'perfil_guardar.php',
    usuarios: 'usuarios.php',
    restablecer_clave: 'restablecer_clave.php',
    banear: 'banear.php',
    desbanear: 'desbanear.php'
};

// api es la funcion que usa el frontend para hablar con PHP
// si recibe datos los manda por POST con el token CSRF, si no hace un GET
export async function api(accion, datos = null, parametros = {}) {
    if (!rutas[accion]) throw new Error('Acción desconocida.');

    const url = new URL(rutas[accion], URL_API);
    const opciones = {
        method: datos === null ? 'GET' : 'POST',
        credentials: 'same-origin',
        headers: {}
    };

    if (datos === null) {
        Object.entries(parametros).forEach(([nombre, valor]) =>
            url.searchParams.set(nombre, valor ?? '')
        );
    } else {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.headers['X-CSRF-Token'] = estado.csrf;
        opciones.body = JSON.stringify(datos);
    }

    let respuesta;
    try {
        respuesta = await fetch(url, opciones);
    } catch {
        throw new Error('No se pudo conectar con el servidor.');
    }

    let resultado;
    try {
        resultado = await respuesta.json();
    } catch {
        throw new Error('El servidor devolvió una respuesta inválida.');
    }

    if (!respuesta.ok || !resultado.ok) {
        throw new Error(resultado.error || 'No se pudo completar la operación.');
    }
    return resultado;
}
