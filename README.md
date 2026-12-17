<p align="center">
  <a href="https://bastiangd.github.io/TeoriaMusicalAplicada/">
    <img src="docs/imagen/vista-previa.png" alt="Teoría musical aplicada: curso gratuito en español para guitarra, bajo o teclado" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://bastiangd.github.io/TeoriaMusicalAplicada/"><img alt="Abrir el curso" src="https://img.shields.io/badge/abrir_el_curso-d9543f?style=for-the-badge"></a>
  <img alt="Gratis" src="https://img.shields.io/badge/gratis-2b3d26?style=for-the-badge">
  <img alt="En español" src="https://img.shields.io/badge/en_español-3a2f26?style=for-the-badge">
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-3a2f26?style=for-the-badge"></a>
</p>

# Teoría musical aplicada

Curso web **gratuito y en español** de teoría musical para **guitarra, bajo o teclado**. Cada concepto se toca antes de nombrarse: primero escuchas y pruebas en tu instrumento, después aprendes cómo se llama.

**👉 Empieza aquí: [bastiangd.github.io/TeoriaMusicalAplicada](https://bastiangd.github.io/TeoriaMusicalAplicada/)**

## Cómo funciona

- **Eliges un instrumento al empezar** y todo el curso se te muestra en él: el mástil de la guitarra o del bajo, o el teclado. Puedes cambiarlo cuando quieras sin perder tu avance.
- **Todo suena.** Las notas, escalas y acordes se escuchan en el navegador, sin descargar nada.
- **Practicas en cada lección** con ejercicios que te dicen al momento si acertaste, con puntos y racha de aciertos.
- **Funciona en el teléfono** y en el computador, sin cuenta ni registro. Tu avance se guarda en tu navegador.

## Programa del curso

| Nivel | Unidad | Temas |
| --- | --- | --- |
| **1 · Fundamentos** | 1 · Leer y escribir la música | El sonido, el pentagrama y las claves, figuras y compás, silencios, puntillo y ligadura |
| | 2 · Ordenar la música | Corcheas, síncopa, tresillo y otros compases; tonos y semitonos |
| | 3 · Signos de repetición y expresión | Repeticiones, dinámica y tempo |
| | 4 · Escalas | Escala mayor, armaduras y círculo de quintas, escalas menores, pentatónica y cromática, **Taller del instrumento** |
| **2 · Armonía** | 5 · Intervalos y acordes | Intervalos, tríadas, séptimas, inversiones y cifrado |
| | 6 · Campo armónico mayor | Acordes de una tonalidad mayor, funciones y cadencias |
| | 7 · Campo armónico menor | Acordes de una tonalidad menor, funciones y cadencias, **Taller del instrumento** |
| **3 · Armonía avanzada y arreglo** | 8 · Armonía enriquecida | Acordes de fuera de la tonalidad |
| | 9 · Modos e improvisación | Los modos y qué escala usar sobre cada acorde |
| | 10 · Arreglo | Herramientas para adaptar y transformar temas |

Al cierre de los niveles 1 y 2 hay un **Taller del instrumento**, donde lo aprendido se aplica al mástil o al teclado: mapas, formas que se repiten, líneas de bajo y acompañamientos.

## Probarlo en tu computador

No hace falta instalar nada. Descarga o clona el repositorio y abre `index.html` en el navegador:

```bash
git clone https://github.com/bastianGd/TeoriaMusicalAplicada.git
cd TeoriaMusicalAplicada
python3 -m http.server 8000   # opcional: luego abre http://localhost:8000
```

## Cómo está hecho

HTML, CSS y JavaScript sin frameworks ni paso de compilación. El sonido se genera en el momento con la Web Audio API (sin archivos de audio) y las partituras se dibujan con [VexFlow](https://www.vexflow.com/).

```
index.html             Elegir instrumento (primera pantalla)
presentacion.html      Antes de empezar: cómo funciona el curso
prototipos/            Una página por lección (u1-…, u2-…, teoria-0X-…, taller-…)
comun/
  curso.js / curso.css Estructura por unidades, menú, puntos y racha
  instrumento.js       Guarda y lee el instrumento elegido
  sonido.js            Sonido de guitarra, bajo y piano, metrónomo
  practica*.js         Ejercicios de práctica de cada lección
docs/
  REQUISITOS.md        Requerimientos del curso (fuente de verdad)
  imagen/              Imagen para compartir el proyecto
```

Para agregar una lección nueva, se crea su página en `prototipos/` y se le pone el `archivo` a su tema en `comun/curso.js`; el menú y los enlaces entre lecciones se actualizan solos.

## Licencia

[MIT](LICENSE). Puedes usar, copiar y adaptar el curso libremente, citando la fuente.
