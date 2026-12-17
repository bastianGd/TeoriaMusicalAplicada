# TeoriaMusicalAplicada

Curso web gratuito de teoría musical aplicada, en español. El alumno elige un instrumento (guitarra, bajo o teclado) y aprende primero practicando y después con el nombre técnico.

## Contenido del repositorio

- `docs/REQUISITOS.md`: requerimientos del curso (rol PO y rol Dev, módulos R0 a R12, módulo opcional de armónicos). Es la fuente de verdad.
- `index.html`: primera pantalla del curso (R0). El alumno elige guitarra, bajo o teclado y la elección queda guardada en su navegador.
- `comun/instrumento.js`: guarda y lee el instrumento elegido; lo usan todas las páginas.
- `comun/sonido.js`: sonido de cuerda compartido por las lecciones (sin archivos de audio), metrónomo y ruido.
- `comun/curso.js` y `comun/curso.css`: estructura del curso por unidades; cada lección toma de aquí su rótulo, la ruta y los enlaces.
- `prototipos/`: dos prototipos HTML ya probados (sonido, mástil, pentagrama). Son punto de partida, no el producto final.

## Estado

Fase inicial. Lecciones hechas, en el orden del curso: Unidad 1 · El sonido (`u1-sonido.html`, R13), Unidad 2 · Tonos y semitonos (`teoria-01-tonos-semitonos.html`, R1), Unidad 4 · La escala mayor (`teoria-02-escala-mayor.html`, R2) y Unidad 5 · Los intervalos (`teoria-03-intervalos.html`, R3). Todas muestran solo el instrumento elegido. `mastil-bajo.html` sigue siendo solo de bajo.

Para probarlo, abre `index.html` en el navegador.
