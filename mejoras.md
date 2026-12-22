# Este archivo es para crear algunas mejoras en la UI/UX de index.html

## Mejoras en la UI/UX:

1. En la escena de "cuartel-home" tenemos la escena de un cuartel donde varios objetos se iluminan cuando les hacemos hover. Y tenemos la funcionalidad que en las pantallas verticales podemos arrastrar la escena para la izquierda y para la derecha para poder ver todos los objetos. 

## Objetivos:

1. Mantener la funcionalidad de arrastrar la escena para la izquierda y para la derecha en pantallas verticales.
2. Necesitamos crear un indicador mas dinámico que le diga al usuario que puede arrastrar para la izquierda o derecha, y podemos hacer que se mueva de un lado a otro de manera sutil para llamar la atención del usuario.
3. Cuando se sale de la sección "cuartel-home" y se entra a otra sección, debemos regresar al estado inicial de la escena, para que cuando el usuario vuelva a entrar a la sección "cuartel-home", pueda ver la presentación inicial de la escena

## Sección "musica-home"

Actualmente en esta sección tenemos 2 cards con las llamada a la acción de ir al repositorio de archivos o a la discografía.

### Objetivos:
1. Las 2 cards actuales en las pantallas horizontales tapan una parte del video de fondo, que en el centro muestra una animación de un tocadisco girando, por lo tanto, vamos a moverlas un 15% a la derecha para que no tape esa parte del fondo.
2. Actualmente, en esta sección en la parte izquierda tenemos una pequeña barra con una animación de un equalizador que dice "Sonido Original". Esta barra la colocaremos en el centro a esa misma altura.
3. En el espacio izquierdo de la pantalla vamos a crear un reproductor con una lista de canciones que dirá "Lo Más Sonado", la lista de canciones podemos obtenerla de la misma fuente json que "discografia.html" y solo colocaremos estas canciones:
    1. "Rica y Apretadita" 
    2. "Tu Pum Pum"
    3. "Muévelo"
    4. "Te Ves Buena"
    5. "Buduff Kun-Kun"
    6. "Funkete"

A cada canción le incluyes un botón de play, la duración, el disco (con link) ícono de "Ver letra", "Spotify"
Al dar clic se va a reproducir la canción y se abrirá un panel de reproducción, tal como sucede en "discografia.html" para mantener el mismo estilo del reproductor.

La idea de esta nueva parte de "Lo Más Sonado" tiene como objetivo a una preview de lo que podemos ver en la discografia, que invite al usuario a dar clic en los enlaces de los discos.

Por lo tanto agrega los detalles necesarios para que tenga un buen impacto visual, que se mantenga la coherencia con el estilo de la página, que use el tema, que tenga animaciones, etc.
