# Jordi Ardanuy · del objeto al sistema

Portfolio de diseño de Jordi Ardanuy, ingeniero en diseño industrial: diseña, investiga y facilita a tres escalas
(objetos, espacios y sistemas). Diseño de producto, computacional, regenerativo y participativo, 2011–2026.

**Prototipo en evolución.** Los textos son provisionales y la web cambia a medida que se prueba.

## Qué hay
- `index.html`: la página. En castellano, inglés y catalán, con cambio de idioma inmediato.
- `lentes/micelio/` y `lentes/rejilla/`: dos maneras de ver los mismos proyectos (micelio generativo y matriz de
  escala por manera de trabajar). La galería con filtros está en la página principal.
- `datos/portfolio.json`: los proyectos y etapas como datos. Todas las vistas leen este archivo; el contenido no
  está escrito en el HTML.
- `medios/`: imágenes de los proyectos.

HTML, CSS y JavaScript sin compilación, sin seguimiento ni cookies. El micelio usa [p5.js](https://p5js.org)
(LGPL-2.1) y [d3](https://d3js.org) (ISC), cargados desde cdnjs.

## Verlo en local
```
python -m http.server 8000
```
y abrir http://localhost:8000. Abrir `index.html` directamente no funciona: la página carga sus datos con `fetch`.

## Derechos
Textos e imágenes: © Jordi Ardanuy y las personas y entidades indicadas en el pie de cada imagen, con su permiso.
Todos los derechos reservados salvo indicación (por ejemplo, las Cartas de futuro, CC BY-SA 4.0). Las imágenes
marcadas «IA» o «especulativo» no muestran obra construida.

Este repositorio es una copia generada: el original de los datos y las herramientas que la producen están aparte.
