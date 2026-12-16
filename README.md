# TeoriaMusicalAplicada

Curso web gratuito de teoría musical aplicada, en español. El alumno elige un instrumento (guitarra, bajo o teclado) y aprende primero practicando y después con el nombre técnico.

## Contenido del repositorio

- `docs/REQUISITOS.md`: requerimientos del curso (rol PO y rol Dev, módulos R0 a R12, módulo opcional de armónicos). Es la fuente de verdad.
- `index.html`: primera pantalla del curso (R0). El alumno elige guitarra, bajo o teclado y la elección queda guardada en su navegador.
- `comun/instrumento.js`: guarda y lee el instrumento elegido; lo usan todas las páginas.
- `comun/sonido.js`: sonido de cuerda compartido por las lecciones (sin archivos de audio).
- `prototipos/`: dos prototipos HTML ya probados (sonido, mástil, pentagrama). Son punto de partida, no el producto final.

## Estado

Fase inicial. Lección 1 (`teoria-01-tonos-semitonos.html`, R1), lección 2 (`teoria-02-escala-mayor.html`, R2) y lección 3 (`teoria-03-intervalos.html`, R3) muestran solo el instrumento elegido. `mastil-bajo.html` sigue siendo solo de bajo.

Para probarlo, abre `index.html` en el navegador.
