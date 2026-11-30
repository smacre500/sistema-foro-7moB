import { estado } from './estado.js';
import { $, escapar, fecha } from './util.js';
import { api } from './api.js';
// carga el perfil por nombre de usuario o id y muestra los formularios si es propio
export async function cargarPerfil(identificador) {
    const parametro = typeof identificador === 'string'
        ? { username: identificador }
        : { id: identificador };
    const datos = await api('perfil', null, parametro);
    const perfil = datos.perfil;
    estado.autor = Number(perfil.id_usuario);

    $('#datos-perfil').innerHTML = `<h1>${escapar(perfil.nombre)}</h1><p class="secundario">@${escapar(perfil.nombre_usuario)}</p><p class="contenido">${escapar(perfil.biografia || 'Sin descripción.')}</p><small class="secundario">Miembro desde ${escapar(fecha(perfil.fecha_registro))}</small>`;

    const propio = Number(estado.usuario?.id_usuario) === Number(perfil.id_usuario);
    const debeCambiarClave = Boolean(estado.usuario?.debe_cambiar_clave);
    $('#editar-perfil').hidden = !propio || debeCambiarClave;
    $('#seguridad-cuenta').hidden = !propio;
    $('#form-cambiar-correo').hidden = debeCambiarClave;
    $('#form-dar-baja').hidden = debeCambiarClave;
    $('#aviso-clave-temporal').hidden = !propio || !debeCambiarClave;
    if (propio) {
        $('#correo-actual').textContent = estado.usuario.correo;
        $('#form-perfil').elements.nombre.value = perfil.nombre;
        $('#form-perfil').elements.biografia.value = perfil.biografia;
    }

    return perfil;
}

export async function guardarPerfil(datos) {
    await api('perfil_guardar', datos);
}
