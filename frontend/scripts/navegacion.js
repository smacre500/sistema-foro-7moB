import { estado, esAdmin, esBaneado } from './estado.js';
import { $, escapar, mensaje } from './util.js';
import { api } from './api.js';
import { actualizarCuenta } from './acceso.js';
import { cargarPublicaciones } from './publicaciones.js';
import { cargarPerfil } from './perfil.js';
import { cargarUsuarios, cargarReportes } from './admin.js';
import { limpiarEditor, abrirEditor } from './editor.js';

const base = () => document.body.dataset.base || '';

export function irA(ruta) {
    const paginas = { '#inicio': '/inicio', '#crear': '/crear', '#admin': '/admin' };
    location.href = `${base()}${paginas[ruta] || ruta}`;
}

// mira que pagina se abrio y carga lo que necesita esa vista
export async function navegar() {
    const pagina = document.body.dataset.pagina;
    if (pagina === 'inicio') {
        await cargarPublicaciones();
        return;
    }
    if (pagina === 'crear') {
        if (!estado.usuario) {
            location.href = `${base()}/inicio?acceso=1`;
            return;
        }
        if (esBaneado()) {
            mensaje('Tu cuenta está suspendida: no podés crear publicaciones.', true);
            irA('#inicio');
            return;
        }
        limpiarEditor();
        const id = new URLSearchParams(location.search).get('editar');
        if (id) {
            const datos = await api('publicacion', null, { id });
            abrirEditor(datos.publicacion);
        } else {
            $('#form-publicacion').elements.titulo.focus();
        }
        return;
    }
    if (pagina === 'perfil') {
        const username = document.body.dataset.username || '';
        const identidad = username || estado.usuario?.nombre_usuario;
        if (!identidad) {
            mensaje('Iniciá sesión para ver tu perfil.', true);
            location.href = `${base()}/inicio?acceso=1`;
            return;
        }
        const perfil = await cargarPerfil(identidad);
        if (!estado.usuario?.debe_cambiar_clave) {
            $('#actividad-perfil').hidden = false;
            await cargarPublicaciones(Number(perfil.id_usuario));
        }
        return;
    }
    if (pagina === 'admin') {
        if (!esAdmin()) {
            mensaje('Esta sección es exclusiva para administradores.', true);
            irA('#inicio');
            return;
        }
        await cargarUsuarios();
        await cargarReportes();
    }
}

// pide el usuario, el token CSRF y las categorias al backend
// con esos datos prepara el menu y carga la pagina actual
export async function iniciar() {
    const pagina = document.body.dataset.pagina;
    document.querySelectorAll('.navegacion a').forEach((enlace) => {
        const activa = enlace.getAttribute('href') === `${base()}/${pagina}`;
        enlace.classList.toggle('activa', activa);
        if (activa) enlace.setAttribute('aria-current', 'page');
        else enlace.removeAttribute('aria-current');
    });
    const datos = await api('inicio');
    estado.usuario = datos.usuario;
    estado.csrf = datos.csrf;
    actualizarCuenta();
    const username = document.body.dataset.username;
    if (estado.usuario?.debe_cambiar_clave &&
        (pagina !== 'perfil' || (username && username !== estado.usuario.nombre_usuario))) {
        location.replace(`${base()}/perfil?cambiar-clave=1`);
        return;
    }
    const categorias = $('#categorias');
    const opcionesCategorias = datos.categorias.map((categoria) =>
            `<option value="${Number(categoria.id_categoria)}">${escapar(categoria.nombre)}</option>`
        ).join('');
    if (categorias) categorias.innerHTML = opcionesCategorias;
    const categoriaReporte = $('#categoria-reporte');
    if (categoriaReporte) categoriaReporte.innerHTML = '<option value="0">Todas</option>' + opcionesCategorias;
    if (estado.usuario && $('#acceso')?.open) $('#acceso').close();
    await navegar();
}
