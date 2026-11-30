
export const $ = (selector) => document.querySelector(selector);
export const escapar = (valor) =>
    String(valor ?? '').replace(
        /[&<>"']/g,
        (letra) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[letra]
    );

export const fecha = (valor) => {
    if (!valor) return '';
    return new Date(String(valor).replace(' ', 'T') + 'Z').toLocaleString('es-AR');
};

export const iniciales = (nombre) =>
    (nombre || 'Foro Institucional')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => [...parte][0])
        .join('')
        .toUpperCase();

export function mensaje(texto, error = false) {
    $('#mensaje').textContent = texto;
    $('#mensaje').classList.toggle('error', error);
    $('#mensaje').hidden = !texto;
}

// busca los botones de una accion y le pone el listener directo a cada uno
export function conectarBotones(contenedor, accion, tarea) {
    contenedor.querySelectorAll(`button[data-accion="${accion}"]`).forEach((boton) => {
        boton.addEventListener('click', async () => {
            if (boton.disabled) return;

            boton.disabled = true;
            try {
                await tarea(Number(boton.dataset.id));
            } catch (error) {
                mensaje(error.message, true);
            } finally {
                boton.disabled = false;
            }
        });
    });
}

// junta los campos del formulario y deshabilita el boton mientras se guarda
export function guardarFormulario(
    destino,
    tarea,
    alFallar = (error) => mensaje(error.message, true)
) {
    const elemento = typeof destino === 'string' ? $(destino) : destino;
    elemento.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        const boton = formulario.querySelector('[type="submit"]');
        if (boton.disabled) return;

        boton.disabled = true;
        try {
            await tarea(Object.fromEntries(new FormData(formulario)), formulario);
        } catch (error) {
            alFallar(error);
        } finally {
            boton.disabled = false;
        }
    });
}
