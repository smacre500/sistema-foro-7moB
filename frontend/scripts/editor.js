import { $ } from './util.js';
import { api } from './api.js';
export function limpiarEditor() {
    const formulario = $('#form-publicacion');
    formulario.reset();
    formulario.elements.id_publicacion.value = '';
    $('#titulo-editor').textContent = 'Crear publicación';
}
// llena el formulario con los datos de una publicacion que ya existe
export function abrirEditor(publicacion) {
    const formulario = $('#form-publicacion');
    ['id_publicacion', 'titulo', 'contenido', 'id_categoria'].forEach((campo) => {
        formulario.elements[campo].value = publicacion[campo];
    });
    $('#titulo-editor').textContent = 'Editar publicación';
    formulario.elements.titulo.focus();
}

// manda el formulario al backend, el id indica si se esta editando
export async function guardarPublicacion(datos) {
    await api('publicar', datos);
    limpiarEditor();
}
