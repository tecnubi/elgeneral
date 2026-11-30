# Reestructuración web

Vamos a reestructurar la web Anteriormente la web tenía un propósito : Tener una ventana oficial de El General, donde se enfocaba en mencionar que su música es un legado para todos los latinos, mostrando algo de su historia de forma atractiva, usando colores oscuros y dorado que resaltan la nostalgía y la identidad del artista, como una época dorada.

Ahora, el objetivo ha cambiado a buscar una comunidad que comente, comparta, que pueda ver toda la historia, investigar toda su música, ver fotos, curiosidades, ver las noticias, unirse al mural de seguidores, y a un feed de una comunidad de un tema en específico, como "La música de los 90", por ello hay que reestructurar toda la página, ya no es una single page como antes que los usuarios solo harían scroll por una sola página, sino que la página principal es como un feed que lleva a las distintas secciones: Mural, Galería, Archivos, Historia, Música (discografía), Comunidad y Contáctanos. Por ello fue que comencé el concepto del cuartel, y buscando más interacción de los usuarios. Ahora la web se dividirá en estas partes:

HOME o Página principal
Secciones
1. Cuartel: Escena presentación interactiva
2. Bienvenida:	Fade-in y desplazamiento suave con un par de imágenes de El General
3. Mural: Mural de seguidores con un aspecto un poco más a un mural callejero y un video introductorio
4. Galería: Aparición desde el fondo de muchas fotos y un link a la galería completa
5. Historia: Un dibujo de El General que al hacer scrolling va cambiando desde niño, hasta la última etapa de su carrera, y varios botones que llevan a la historia (Sobre el General, Timeline, Curiosidades, Biografía para el Lector)
6. Discografía:	Una mesa con varios discos que van saliendo de sus caratulas al hacer scroll, y el link a la discografía completa
7. Noticias: Últimos artículos o noticias del Blog
8. Comunidad:	Feed dinámico, sin movimiento excesivo
9. Contacto: un zoom al escritorio de El General, y al teléfono con el diálogo "Comunícate con el equipo de El Legado"

Páginas externas:
1. Galería: La galería completa de fotos, al hacer clic sobre ellas se logran ver en grande, con un texto de dicha imagen. (galeria.html)
2. Historia: Toda la parte histórica, serán 4 secciones  (historia.html)
   Sobre El General: breve resumen
   Timeline: Linea del tiempo resumida 
   Curiosidades: Cards de las últimas curiosidades (curiosidades.html)
   Biografía para el lector: Link para la biografía (biografia.html)
3. Discografía: La discografía que ya tenemos lista (discografia.html)
4. Noticias: El blog que ya tenemos listo (blog.html)
5. Biografia: La biografía para el lector como la tenemos (biografia.html)
6. Curiosidades: La sección de curiosidades (curiosidades.html)
7. Archivo: Repositorio de archivos (archivo.html)

# Realizar la siguiente reestructuración:

1. La sección "hero-section" del index (Sección con algunas cards como un slider de videos), lo vamos a mover para el final del index, antes del footer

2. La sección del index "ANÉCDOTAS — Tu Historia con El General" le vamos a colocar un fondo detrás de "vault-background" el cual será un mural dibujado, para que tenga un aspecto mas callejero. Esa imagen la encontramos en "/reestructuracion/01-mural/fondo-mural.webp" o "/reestructuracion/01-mural/fondo-mural.jpg" en caso no tenga soporte para webp, por lo que usarás una etiqueta picture con la carga del webp por defecto.

al fondo dinámico "vault-background" le daremos un margen a la izquierda y derecha ya que tiene un ancho completo del body y queremos que se vea el mural de atrás, por lo que tambien vas a quitar el fondo dorado.

vas hacer la animación css con scroll para que vaya apareciendo el mural de fondo a medida que vaya entrando a esta sección 

3. La sección actual del index "TRANSICIÓN 1 — Parallax Disco" id="transicion-1" vamos a quitar el gif animado "t1-animacion" y el svg "t1-fondo3", lo demás vamos a reusarlo para la nueva sección de historia que te daré los detalles, en el punto 6, por lo tanto esta sección nueva de "Historia" irá después de la galería

4. La sección actual del index class="sobre-general" tiene 2 partes, la parte 1 la vamos a mover a un nuevo archivo historia.html, la primera sección de ese archivo o página, será "Sobre El General" y ahí mostraremos esta "Parte 1" de sobre-general, sin embargo la parte 2 de esta la colocaremos despues de la escena del home, y el título "Recordemos" lo vas a modificar por "Recordemos Algo" 

5. La sección actual del index "galeria-section" "GALERÍA" vamos a moverlo a un nuevo archivo galeria.html, y vamos hacer una sección nueva de galería en el index que ya no será una galería horizontal que se mueve con el scroll, sino una animación con scroll y un link a galeria.html

Esta nueva sección de galería con animación será como la que vemos en la imagen "reestructuracion/02-galeria/galeria-home.jpg" al frente y al centro tenemos una card que dice "Un legado Visual" "Galería" en grande y dorado gradiante, "para ver más fotografías de El General, visita aquí" y un botón dorado que dice "Ir a Galería"
Detrás tenemos una animación, donde haremos cards de fotos tipo polaroid con las fotos que ubicamos en "/reestructuracion/02-galeria/fotos/" al hacer scroll las fotos vendrán desde el fondo del centro unas se moverán a la parte izquierda y otras a la derecha, de forma dispersa. Cuando vienen del fondo se verán pequeñas y con desenfoque y al ir hacia el frente se verán mas nítidas y grandes y se van desapareciendo. Puedes fijarte bien en galeria-home.jpg, para que logremos ese efecto interesante.

6. La sección actual de "historia-scroll-wrapper" "HISTORIA" vamos a modificarla, el contenido de esa sección tiene un timeline que se va mostrando al hacer scroll, sin embargo esa sección la moveremos como segunda sección en el archivo que mencionamos en el punto 4 "historia.html" y el timeline ira después de "Sobre El General" en ese archivo.
Ahora en el index en esta parte de "Historia" crearemos una nueva sección que deberá quedar como la imagen "/reestructuracion/03-historia/historia.jpg" en el fondo tendremos el disco, ya como lo teniamos listo en "TRANSICIÓN 1 — Parallax Disco" solo que sin el svg y sin el gif animado, ahora sobre ese fondo del disco de forma centrada en el disco mostraremos varias imagenes en secuencia cada 2 segundos, dichas imagenes las tenemos aquí:
"/reestructuracion/03-historia/historia1.webp"
"/reestructuracion/03-historia/historia1.jpg"
"/reestructuracion/03-historia/historia2.webp"
"/reestructuracion/03-historia/historia2.jpg"
"/reestructuracion/03-historia/historia3.webp"
"/reestructuracion/03-historia/historia3.jpg"
"/reestructuracion/03-historia/historia4.webp"
"/reestructuracion/03-historia/historia4.jpg"
"/reestructuracion/03-historia/historia5.webp"
"/reestructuracion/03-historia/historia5.jpg"

siempre usando la etiqueta picture para dar prioridad al webp y en caso que no haya soporte se muestra el jpg

También mostraremos 4 cards abajo al centro
1- Sobre el General (Su icono esta en "/reestructuracion/03-historia/01-sobre.svg") se linkea a historia.html sección "Sobre El General"
2- Linea de Tiempo (Su icono esta en "/reestructuracion/03-historia/02-timeline.svg") se linkea a historia.html sección "Timeline"
3- Curiosidades (Su icono esta en "/reestructuracion/03-historia/03-curiosidad.svg") se linkea a historia.html sección "Curiosidades"
4- Biografía (Su icono esta en "/reestructuracion/03-historia/04-biografia.svg") se linkea a historia.html sección "Biografia"

Cada card se cargará de forma progresiva con un movimiento y un fade-in con css al entrar a esta sección, 
A la izquierda mostraremos el texto 
"Conoce cada"
"detalle"
"de el"
"Legado Latino"
vas a usar los mismos estilos en este texto que en la clase "redes-body" de la sección de redes, creando una linea por cada texto y la ultima linea usando arkipelago accent

7. Las secciones REDES SOCIALES "redes-scroll-wrapper" y "COMENTARIOS" "comentarios-section" los moveremos a un nuevo archivo contactanos.html

Asegurate de que al entrar en cada sección nueva los elementos tengan sus animaciones con css para darle mayor interacción y mejor experiencia


8. El Menú hamburguesa principal tambien vas a reorganizarlo


9. Debajo de la sección de historia-home-main del index, vamos a crear una nueva sección "Música",  que tendrá 2 botones tipo card que se van a "Repositorio y Arhivos" archivo.html (no se debe mostrar solo es el link) y a "Discografía" discografia.html (no se debe mostrar solo es el link)

podemos ver un ejemplo de como quedará en "/reestructuracion/04-musica/musica.jpg" 

a la izquierda tendremos un fondo "/reestructuracion/04-musica/fondo2.webp" con su jpg en caso de que no funcione webp

tambien puedes agregarle una capa con una viñeta y un efecto parallax 

los iconos de los botones los tenemos aqui
"/reestructuracion/04-musica/discografia.svg" 
"/reestructuracion/04-musica/repositorio.svg" 


