
# GLOBAL

## 1. Colores (Se cambiarán los colores)
- Fondo: #0c0c0c
- Color Accent Dorado: #f3bb33
- Degradado Dorado: #fbe8ae  #f9c837 #e29627 

## 2. Tipografias (Se cambiarán las tipografias)
- Impact: Instalar fuente en el proyecto impact.ttf cambiará a Bebas Neue Regular 
- Ephesis:  './ephesis-regular.woff2' cambiará a Arkipelago './arkipelago.woff2' o './arkipelago.woff'
- Google Sans:  './GoogleSans-Regular.woff2' cambiará a Roboto

- Nueva fuente: Lusitana, con Serif para algunos títulos y textos

Bebas Neue Regular, Roboto y Lusitana se usan desde google fonts
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Lusitana:wght@400;700&family=Roboto:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
Arkipelago se debe instalar al cargar la web 

# SECCIONES DE LA WEB
 * Header
 * Home (Llamado desde el menú)
 * Transición 1 (Gif animado con un fondo y un efecto parallax)
 * Sobre El General (llamado desde el menú)
 * Galería (Llamado desde el menú)
 * Transición 2 (Frase icónica dividida en 3 partes, y 2 imagenes, con un fondo en parallax)
 * Historia (Llamado desde el menú)
 * Redes Sociales (Llamado desde el menú)
 * Comentarios (Llamado desde el menú)
 * Footer (Llamado desde el menú)

# HEADER

## 1. Logo
- Nuevo Logo en dorado "./logo_general.png"

## 2. Texto "Sitio Web Oficial | El General"
El texto "El General"
- Debe estar en dorado "#f3bb33"
- Tipografía "Arkipelago"

# HOME

Al cambiar los estilos globales, el home estaría listo.


# TRANSICIÓN 1
- Tendrá un alto de 100vh y un ancho de 100vw
- El fondo de profundidad siempre tendrá el mismo color
- En esta sección existiran varias capas de fondo:
    * Fondo 1: './disco.png' (Es la imagen de un disco de acetato que deberá cubrir un 98% del ancho, y una posición central, con una transparencia del 40%. Para que el disco no se vea en la sección de arriba en algunos dispositivos, esta sección deberá tener una profundidad mas que el Home, el disco girará al hacer scroll y tendrá un efecto parallax bajando un poco mas lento que el scroll) en el inicio de la siguiente sección el disco desaparecerá con un fade out suave y lento) 
    . Fondo 2 sera una capa arriba del fondo 1 con un degradado donde un 20% de arriba tendrá el mismo color de fondo (#0c0c0c) sin transparencia, el 60% siguiente tendrá el color de fondo (#f3bb33) con una transparencia al 0% y el 20% inferior tendrá el color del fondo tambien pero sin transparencia, esta capa tambien ocupará el 100% de la pantalla, y no se moverá con parallax, servirá para mostrar el centro del disco y que se note el degradado. 
    - Fondo 3 será un svg, que dice "RITMO" con solo el trazo, el mismo debe ocupar un 90% del ancho de la pantalla y debe mostrarse en el centro. No debe tener ningun movimiento con parallax. 
    - Fondo 4, será una capa cuadrada con el aspecto de relacion 1/1, para crear un degradado radial y este se vea como un circulo en el centro de la pantalla, debe tener un ancho del 60% y debe estar en el centro. El degrado será desde el centro hacia afuera #ce9645 con transparencia al 70%, #e5a642 con transparencia al 70%, y #ffea36 con transparencia al 0%. Ademas esta capa tendrá una transparencia al 30% y un efecto de desenfoque gaussiano o blur de 10px. En las pantallas verticales el fondo 4 deberá tener un ancho de un 80% y la altura respecto a su relación 1/1 para ser cuadrada
    - Animación, Será una imagen gif con animación y ocupará el 80% del alto del Fondo 4, deberá estar centrado con el Fondo 4. 

    La imagenes de referencia de esta sección son:
    * './transicion_1_horizontal.png' para pantallas horizontales 
    * './transicion_1_vertical.png' para pantallas verticales

# ESPACIO
Habrá un espació de unos 100px antes de pasar a la siguiente sección. 

# SOBRE EL GENERAL
- Tendrá a su vez 2 secciones con un alto de 100vh y un ancho de 100vw

### La parte 1 de la sección "Sobre El General"
- Tendremos un subtitulo y un titulo, el subtítulo dirá: "SOBRE EL" con letras Bebas neue en color blanco y tamaño normal, estará posicionado arriba en el centro de la sección.
Luego tendrémos el título que tendrá el texto "EL GENERAL" con letras con serif "Lusitana" en Bold con tamaño el doble que el subtitulo, estará posicionado abajo del subtitulo y tambien en el centro de la sección. Este texto tendrá un degradado de arriba hacia abajo con los colores #fbe8ae #f9c837 #e29627
- De fondo en esta parte, tendremos la mitad de un circulo degradado radial dorado, que estará aproximadamente a un 50% del alto de la primera sección y totalmente a la izquierda, y ocupará un 60% del ancho de la pantalla mientras que el alto será automático. Usaremos la imagen "./dorado_radial.png" esta misma imagen se usará en otros fondos de la web.
- en las pantallas horizontales, la pantalla se dividirá en 2, la parte izquierda tendrá un texto centrado con letras grandes, comenzarán con una transparencia al 15%, y mientras se va haciendo scroll se iran iluminando las lineas. Este es el texto
"Originario de Panamá(Panamá en color dorado). El General revolucionó
la industria al fusionar ritmos 
jamaicanos con el 
sabor tropical(sabor tropical en color dorado) y líricas en 
español e inglés. 
Esta música no solo definió el sonido de la
década de los 90, sino que estableció las 
estructuras rítmicas (estructuras rítmicas en color dorado) sobre las cuales se
construye el reguetón contemporáneo."
En la parte derecha tendremos una card con fondo blanco, un padding de 30px, para simular una foto polaroid, el ancho de la card será el 70% del ancho de la sección derecha y estará en el centro. Dentro de la card tendremos una imagen de "El General" ./sobre/general1.jpg, y al hacer scroll cambiará la imagen a ./sobre/general2.jpg, la card debe tener un aspect ratio de 1/1. para ser cuadrada, y la foto deberá encajar con un cover del tamaño de la card menos el padding. No debe deformar la imagen, ni distorsionarla. 
Para pantallas verticales se dividirá la pantalla en 2 de arriba hacia abajo. La parte de arriba tendrá el texto con una fuente que sea grande pero que no se desborde, y la parte de abajo tendrá la card con la imagen, el fondo será el mismo que el de las pantallas horizontales.

### La parte 2 de la sección "Sobre El General"
- Tendrá un alto de 100vh y un ancho de 100vw
- Arriba en el centro tendremos un texto pequeño con letras "Arkipielago" en color blanco que dirá "Recordemos"
- Tendrá un fondo abajo a la derecha con una forma circular, degradado dorado./dorado_radial.png, sin embargo como esa imagen esta creada para la parte izquuierda, tendremos que rotar la imagen 180 grados. Ademas esta capa ocupará un 40% del alto de la pantalla y estará pegado a la derecha.
- Abajo de ese texto tendremos una imagen con una linea dorada que será una separación, la imagen es "./separador_dorado.png" y tendrá un ancho de un 60% del ancho de la pantalla y estará al centro.
- para la parte de abajo en las pantallas horizontales dividiremos la pantalla en 2, en la parte izquierda tendremos varias cards, unas arribas de otras, las 2 cards que estan en la parte de abajo tendrán grados de inclinación de 350 grados la de mas arriba y 10 grados la de abajo. Cada card tendrá una imagen dentro con el texto abajo de la imagen. Al hacer scroll se cambiarán de posición la de arriba se colocará abajo y luego de nuevo se cambiarán de posición. Con un efecto como si alguien manualmente estuviera cambiandolas de posición. 
Las imagenes que usaremos para las cards de esta parte son "./sobre/general3.jpg"  "./sobre/general5.jpg" y "./sobre/general4.jpg" 
En la parte derecha tendremos una frase con letras grandes con fuentes en Bebas Neueque dirá lo siguiente: 
"LA ENERGÍA (Energía en dorado y fuente arkipielago) DE ESA
GENERACIÓN Cada Baile (Cada Baile en dorado y fuente arkipielago) HIZO
POSIBLE ESTE
MOVIMIENTO MUSICAL
QUE AUN VIVE EN
EL Ritmo Latino (Ritmo Latino en dorado y fuente arkipielago)
"
Al entrar a esta parte de la sección de sobre el general el texto estará con una transparencia al 20% y a medida que haga scroll va pasandos su linea una a una con un efecto como si alguien estuviera escribiendo, sin transparencia al texto que se va enfocando. 

Para las pantallas verticales, la parte de arriba tendrá igualmente las cards una arriba de otras con el mismo efecto de cambiarse de posición al hacerse scroll, ocupará un 70% de la pantalla, con el texto debajo de las cards. En la parte de abajo estará el texto centrao tal como en las pantallas horizontales, esto se hace para que el usuario no tenga que hacer scroll tanto para leer. 

Las imagenes de como debe quedar esta sección son:
- './sobre/sobre_el_general_horizontal.png'
- './sobre/sobre_el_general_vertical.png'

# ESPACIO
Habrá un espació de unos 100px antes de pasar a la siguiente sección.

# Galería
- Tendrá un alto de 100vh y un ancho de 100vw
- Arriba en el centro tendremos un texto pequeño con letras "Bebas Neure" en color blanco que dirá "Un legado visual" y abajo un texto "Lucitana" en con un degradado de abajo hacia arriba con los colores #fbe8ae #f9c837 #e29627, este texto estará centrado y ocupará un 70% del ancho de la pantalla.
- Abajo del titulo tendremos un carrusel o seccion entera con cards de imagenes, que sobresale a la derecha de la pantalla, al hacer scroll se movera hacia la izquierda mostrando todas las imagenes de la galeria. este carrusel ocupará el 70% del alto de la pantalla, y de ancho estará en auto dependiendo de las fotos que se carguen en la dirección './galeria/'.
- Esta sección de carrusel, a la izquierda tendrá una frase en grande con 4 lineas: 
"VIVE EL" (bebas neure y color blanco)
"RECUERDO"(bebas neure y color blanco)
"DE UNA"(bebas neure y color blanco)
"Época Dorada"(En dorado y fuente lucitana)
- Cada card de la galeria tendrá un 60% del alto del carrusel, y el ancho dependerá del alto, para mantener el aspect ratio de las imagenes. No deben distorcionarse. Cada card tendrá un padding interno de 30px con un background de color blanco, para imitar a fotos polaroid, y dentro tendrán una foto que será adaptable al cuadrado de la foto sin distorsionarse con un object fit cover.  
- El texto de la izquierda son 4 lineas y al momento de aparecer en pantalla tendrán una entrada animada, una linea vendrá del lado izquiero y la siguiente del lado derecho, la otra del lado izquierdo y la otra del lado derecho a distintos timing sin embargo las 4 deben aparecer en un lapso de 2 segundos. El carrusel en si va a empezar a moverse cuando se termine de escribir el texto. y seguirá desplazandose de derecha a izquierda hasta llegar a la ultima card, luego de haberse mostrado la ultima card al hacer scroll seguirá bajando a la siguiente sección.
- Las cards al entrar por el borde derecho al pasar 50px de ese borde, hará una animación se elevará un poco mostrando la descripción de la imagen abajo, con 3 lineas, la primera linea sera el nombre de la foto, y sera con bebas neus, color blanco, letras pequeñas. la segunda linea un titulo de la foto con Arkipelago en color blanco y letras regular, y la tercera linea con letras en roboto extra small, con derechos de autor. En el momento en que la siguiente card enetre por la pantalla y vaya hacer la animación, la card que ya se habia elevado debe volver a su posición normal y no mostrar su descripción. La animación para elevar la card debe ser rapido y suave con rebote y volver a bajar a la misma velocidad y sin rebote, es decir subir en 0.3seg y bajar en 0.3seg sin embargo la animación debe parecer natural. 
- Abajo a la izquierda tendremos un boton con borde dorado y letras blancas que dirá "Saltar Galería" al clicarlo saltará a la siguiente sencción. 

En las pantallas verticales: La animación de las cards será igual pero comenzará una vez que la card haya pasado 10 px del borde derecho. y el botón de "Saltar galería" se mostrará abajo al centro de esta sección de galería. 

Las imagenes que se cargarán en las cards hay que leerlas de la carpeta './galeria/' y se leeran de un json que se llamará galeria.json, en el cual agregaremos el archivo, el nombre, el titulo, y derechos de autor.

Al hacer clic a una card se abrirá una nueva ventana y se mostrará la imagen en grande y su descripción.

Esta sección de galería se verá así:
- './galeria/galeria_horizontal.png'
- './galeria/galeria_vertical.png'

# ESPACIO
Habrá un espació de unos 100px antes de pasar a la siguiente sección. 

# TRANSICIÓN 2
Esta sección tendrá un alto de 100vh y un ancho de 100vw.
- El fondo tendrá abajo a la derecha un degradado radial dorado se usará la misma imagen "./dorado_radial.png" sin embargo como estará ubicado a la derecha, hay que darle una rotación de 180 grados, ocupará el 50% del ancho de la pantalla y el alto será automático.
- Luego habrá otro fondo que serán 2 imagenes de textos de sus bordes que dirán "SIGUE EL" "LEGADO". y ocuparán el 90% del ancho de la pantalla, centrados, uno arriba del otro. con una separación de 40px entre ambas. Cada linea de texto será un svg "./sigueel.svg" y "./legado.svg". Ambas le colocaremos una transparencia al 40%
- Luego tendremos otra capa con un texto de 3 partes: 
"Y NADIE"
"LO PUEDE"
"PARAR...aa"
cada parte ira en una ubicación distinta
"Y NADIE" en la parte de arriba a la izquierda.
"LO PUEDE" en el centro de la pantalla.
"PARAR...aa" en la parte de abajo a la derecha.
- Las letras son todas en Bebas Neue y de tamaño grande.
- Cada linea se irá mostrando a medida que el usuario haga scroll se mostrará una animación que muestre cada linea de forma individual, es decir la primera linea en un momento, la segunda en otro y la tercera en otro. Y a medida que cada linea se va mostrando ira cambiando de opacidad de 0 a 1, con un ease-in-out y duracion de 1s.
- habrán 2 imagenes con una relación de 4:3 arriba a la derecha y abajo a la izquierda, ambas imagenes deben ir alineadas con los textos y no deben montarse uno sobre el otro. y tambien se mostrarán cuando las lineas se muestren la primera al mismo tiempo que la primera linea y la imagen de abajo cuando se cargue la tercera linea.
- Las imagenes que se mostrarán son: "./transicion2/01.jpg" y "./transicion2/02.jpg".
- Esta sección se verá así:
    - "./transicion2/transicion_horizontal.png"
    - "./transicion2/transicion_vertical.png"

# HISTORIA
Esta sección tendrá un alto de 100vh y un ancho de 100vw.
- Se mostrará el subtitulo con letras pequeñas blancas bebas neue, que dirá "CONOCE SU" arriba y centrado.
- Abajo del subtitulo tendremos el titulo "LUCITANA" en letras grandes y fuente lucitana con un degradado de arriba hacia abajo con los colores #fbe8ae #f9c837 #e29627. Y será centrado.
- El fondo tendrá abajo a la izquierda un degradado radial dorado se usará la misma imagen "./dorado_radial.png". Ocupará el 50% del ancho de la pantalla y el alto será automático.
- Luego tendremos un carrusel horizontal controlado, el cual es una sección horizontal que a medida que el usuario scrollea se moverá de izquierda a derecha mostrando todas las imágenes de la galería. Esta sección tendrá un alto del 70% del ancho de la pantalla. 
- Esta sección tendrá dos flechas una a la izquierda y otra a la derecha para poder controlar el carrusel.
- En el carrusel tenemos 2 partes, la primera va arriba donde iran los textos, y abajo donde iran las imagenes que aparecerán a medida que el usuario hace scroll y se va mostrando cada texto.
Te explicaré como van sincronizadas las apariciones de las imágenes respecto a los textos que se van mostrando.

# Orden de textos
Los textos van de la siguiente manera: "EN EL" separador "CORAZÓN" separador "DE"
1. El General, pionero del reggae en español, nació en Panamá, sus raices fueron de Jamaica y Trinidad y Tobago. (texto en roboto blanco, el texto "pionero del reggaer en español" en dorado)
- Separador 1
2. Desde niño hasta su adolescencia (Letras en pequeño color blanco bebas neue)
3. A los (texto roboto en blanco y pequeño)
    12 (texto Lusitana super grande y dorado)
    (abajo del 12 a la derecha) Años, pasó... (letra roboto super pequeña blanca)
- Separador 2
4. De vender diarios y bebidas, en Río Abajo (Panamá)  a grabar canciones en Cassettes y repartirlas en colectivos. (texto en roboto regular blanco, "(Panamá)" en dorado)
- Separador 3
5. (arriba en color dorado, letras pequeñas bebas neue) OBTIENE UNA BECA Y...
   (Abajo en roboto regular blanco)Se muda a New York, graduándose en la Universidad y comienza su carrera como rapero deejay (rapero deejay en dorado)
- Separador 4
6. (En letras blancas bebas neue pequeñas) LANZA SU PRIMER ALBUM
    (A la derecha del texto en roboto pequeño blanco)En
    (abajo en letras muy grandes Lusitana dorado)1990
    (abajo a la derecha, roboto blanco pequeño)Grabando los temas
- Separador 5
7. (En Roboto letras blancas regular)“Pu Tun Tun” y “Teves Buena”, 
basado en canciones de reggae jamaiquinas, con un estilo latino.
(“Pu Tun Tun” y “Teves Buena”, y "latino" en dorado)
- Separador 6
8. (texto en roboto pequeño blanco)En
    (abajo en letras muy grandes Lusitana dorado)1991
    (abajo a la derecha, roboto blanco pequeño)Su disco
- Separador 7
9. (En Roboto regular color blanco) “Muévelo con el General” le permitió recorrer América Latina, y parte del mundo. (“Muévelo con el General” en dorado)
- Separador 8
10. (En letras blancas bebas neue pequeñas) GANANDO reconocimiento y los premios
    (A la derecha del texto en roboto pequeño blanco 4 lineas)
    MTV International Award
    6 Billboard
    12 Premios lo Nuestro
    Gaviota de Plata (Viña del Mar)
    (A la derecha del texto en roboto pequeño blanco 3 lineas)
    32 Discos de Oro
    17 Discos de Platino
    12 Llaves de Ciudad
- Separador 9
11. (En letras blancas roboto pequeño)En
     (Abajo en letras muy grandes Lusitana Dorado)2004
     (Abajo a la derecha letras roboto blanco pequeño)Decide
- Separador 10
12. (En letras blancas roboto regular)Retirarse de la industria 
musical, realizando su última gira en el año 2006("Retirarse" en dorado)
- Separador 11
13. (En bebas neue blanco pequeñas)EN LA ACTUALIDAD
    (A la derecha en letras pequeñas roboto blanco)En
    (Abajo en Lusitana Muy grande dorado)2026
    (Abajo a la derecha, roboto blanco pequeño)Dejamos
14. (En letras blancas roboto regular)Un Legado Musical dentro del movimiento urbano, reggaeton y rap en español. Fijando los cimientos de estos generos("Legado Musical" en dorado)
    (Al final a la derecha en Arkipelago dorado y grande)Latinos

Cada separador tiene una imagen svg diferente, la cual ubicamos en "./historia/separador1.svg" hasta "./historia/separador11.svg"

# Orden de Imagenes 
1. Imagen de Mundo el cual ubicamos en "./historia/mundo.png" Esta imagen es cuadrada, con aspecto de relación 1/1 por lo tanto agregaremos en una caja cuadrada y dentro de ella pondremos la imagen que ocupará el 100% del ancho y alto de la caja.
2. Dentro de la caja agregaremos otra imagen sobre el mundo el mapa de panama "./historia/panama.png" y ocupará el 50% del ancho de la caja y estará centrado verticalmente, la misma aparecerá con una transición de fade in suave.
3.  Dentro de la misma caja, desaparecerá el mapa de panamá con un fade out suave y aparecerá la ciudad de panamá "./historia/pty.png" y ocupará el 50% del ancho de la caja y estará centrado verticalmente, la misma aparecerá con una transición de fade in suave.
4.  Dentro de la misma caja, desaparecerá la ciudad de panamá con un fade out suave y aparecerá la imagen de la estatua de libertad de new york "./historia/newyork.png" y ocupará el 50% del ancho de la caja y estará centrado verticalmente, la misma aparecerá con una transición de fade in suave. 
5. La caja con el mundo desaparecerá con un movimiento y un fade out suave. y aparecerá la imagen del general, alineado abajo del carrusel, con un movimiento de derecha a izquierda suave a la vez que aparece con un fade in. Esta imagen es del general en un estudio de grabacion y se encuentra en "./historia/1990.png".
6. La imagen del general en el estudio de grabacion desaparecerá con un movimiento y su fade out suave y aparecerá la imagen de un concierto del general, el cual estará alineado abajo del carrusel con un movimiento de derecha a izquierda suave a la vez que aparece con un fade in. Esta imagen es del general en un concierto y se encuentra en "./historia/1991.png"
7. La imagen del concierto del general desaparecerá con un movimiento y su fade out suave y aparecerá la imagen de una premiación del general, el cual estará alineado abajo del carrusel con un movimiento de derecha a izquierda suave a la vez que aparece con un fade in. Esta imagen es del general en una premiación y se encuentra en "./historia/premiacion.png"
8. Al hacer otro scroll aun no desaparecerá la imagen del general de la premiacion y aparecerán a la derecha 3 imagenes una despues de la otra: a la derecha de la imagen de premiacion y una debajo de la otra. las imagenes son "./historia/premios1.png", "./historia/premios2.png", "./historia/premios3.png"
9. la imagen de la premiacion y los premios desaparecerán con un fade out suave. y aparecerá la imagen del general en un concierto de despedida, alineado abajo del carrusel, con un fade in suave de entrada. Esta imagen se encuentra en "./historia/2004.png"
10. La imagen de despedida del general desaparecerá con un fade out suave y aparecerá una nueva imagen del general de la promocion del legado de este 2026, alineado abajo del carrusel, con un fade in suave de entrada. Esta imagen se encuentra en "./historia/2026.png"

# Sincronizacion de textos con imágenes
1. Al entrar a la sección de la historia despues de ver el titulo al ir haciendo scroll se ira moviendo el carrusel del time line, lo primero que veremos es el mundo que cuando este ya haya entrado por el borde derecho de la pantalla, comenzará a entrar el primer texto, una vez que el mundo se posicione en la parte central de la pantalla, al seguir haciendo scroll iran apareciendo los textos.
2. Una vez que el primer texto este sobre el mundo, se hará la primera transición de imagenes, apareciendo el mapa de Panamá.
3. Al seguir haciendo scroll se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "12 años" este sobre el mapa de panamá, se hará la segunda transición de imagenes, apareciendo la ciudad de panamá.
4. Al seguir haciendo scroll se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "New York" este sobre la ciudad de panamá, se hará la tercera transición de imagenes, apareciendo la estatua de libertad.
5. Al seguir haciendo scroll se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "En 1990" este sobre la estatua de libertad se hará la cuarta transición de imagenes, apareciendo la imagen del general en el estudio de grabacion.
6. Al seguir haciendo scroll se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "En 1991" este sobre la imagen del general en el estudio de grabacion se hará la quinta transición de imagenes, apareciendo la imagen del general en un concierto.
7. Al seguir haciendo scroll se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "GANANDO RECONOCIMIENTO" este sobre la imagen del general en un concierto, desaparecerá la imagen del general en el estudio de grabacion y aparecerá la imagen del general en una premiación. Consecutivamente al hacer otro scroll aparecerán los premios a la derecha.
8. Al seguir haciendo scroll se se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "2004" este sobre la imagen del general en una premiación, desaparecerá la imagen del general en una premiación y aparecerá la imagen del general en un concierto de despedida.
9. Al seguir haciendo scroll se se ira moviendo el texto de arriba e iran apareciendo, una vez que el texto "2026" este sobre la imagen del general en un concierto de despedida, desaparecerá la imagen del general en un concierto de despedida y aparecerá la imagen del general en un concierto de despedida.

Esto debe funcionar tambien al reverso si se hace scroll hacia arriba se retrocede el time line.

Cada vez que aparecen los separadores serán con una animación de izquierda hacia abajo ya que son svg.

Las imagenes de referencia de esta sección de Historia las encontramos en 
"./historia-horizontal.png" 
"./historia-vertical.png"

# ESPACIO
Habrá un espació de unos 100px antes de pasar a la siguiente sección. 

# REDES

Esta sección tendrá un alto de 100vh y un ancho de 100vw.
- Se mostrará el subtitulo con letras pequeñas blancas bebas neue, que dirá "CONOCE SU" arriba y centrado.
- Abajo del subtitulo tendremos el titulo "LUCITANA" en letras grandes y fuente lucitana con un degradado de arriba hacia abajo con los colores #fbe8ae #f9c837 #e29627. Y será centrado.
- El fondo tendrá Arriba a la izquierda un degradado radial dorado se usará la misma imagen "./dorado_radial.png". Ocupará el 50% del ancho de la pantalla y el alto será automático.
- Luego tendremos otro fondo con las letras de un SVG que dirá "SOCIAL" y ocupará un 90% del ancho de la pantalla, y el alto automático, centrado verticalmente
- En las pantallas horizontales dividiremos la sección en 2 partes, izquierda y derecha. 
En la parte izquierda: tendra 4 lineas 
SIGUE (Letras blancas bebas neue muy grandes)
EL RITMO (Letras blancas bebas neue muy grandes)
LATINO (Letras blancas bebas neue muy grandes)
OFICIAL (Letras doradas Arkipelago muy grandes)
Cada linea entrara con un fade in de abajo hacia arriba uno detras del otro
En la derecha: tendremos un carrusel vertical, el cual tendrá el alto necesario al cargar todas las redes sociales y sus botones, pero no se verá completo ya que su caja padre de la derecha solo ocupará la parte derecha de la pantalla y las redes sociales no deben salirse de esta caja. Pero al ir haciendo scroll se moverá ese carrusel hacia arriba mostrando las demás redes sociales. 
En esta caja se podrán ver 2 lineas y parte de la tercera linea que se ira perdiendo por un degradado en la parte de abajo.
Cada linea del carrusel mostrará una imagen de un cassete y abajo del cassete dirá de forma centrada el nombre de la red social (Instagram, Tiktok, Youtube, Facebook, Spotify, Apple Music, Amazon Music)
a la parte derecha del cassete veremos el botón de esa red social, el cual tendrá el 70% del alto del cassete, y tendrá el link a la red social correspondiente. 
La imagen del cassete lo tenemos en: "./redes/cassete.png"
Las imagenes de los botones son: 
"./redes/instagram.png"
"./redes/tiktok.png"
"./redes/youtube.png"
"./redes/facebook.png"
"./redes/spotify.png"
"./redes/apple.png"
"./redes/amazon.png"

Al hacer scroll cuando el carrusel este bajando o subiendo, la linea que se encuentre en el centro tendrá una animación de escalar su tamaño a 1.4. 

En las pantallas verticales no se dividirá en izquierda y derecha, sino en arriba y abajo, arriba se mostrarán las lineas de texto y abajo el carrusel de redes sociales.

Las imagenes de esta sección de redes las encontramos en:
"./redes_horizontal.png"
"./redes_vertical.png"

# ESPACIO
Habrá un espació de unos 100px antes de pasar a la siguiente sección. 

# COMENTARIOS
Esta sección tendrá un alto de 100vh y un ancho de 100vw.
- Se mostrará el subtitulo con letras pequeñas blancas bebas neue, que dirá "DEJA TU HUELLA".
- Abajo del subtitulo tendremos el titulo "Comentarios" en letras grandes y fuente lucitana con un degradado de arriba hacia abajo con los colores #fbe8ae #f9c837 #e29627. Y será centrado.
- El fondo tendrá abajo a la izquierda un degradado radial dorado se usará la misma imagen "./dorado_radial.png". Ocupará el 50% del ancho de la pantalla y el alto será automático.
- Esta sección tendrá un formulario dentro de una caja que parece una tablet dorada. 
Para las pantallas horizontales el ancho de la caja sera del 70% del ancho de la pantalla y el alto será del 70% del alto de la pantalla.
- El fondo de la caja tendrá un degradado de arriba hacia abajo con los colores #fbe8ae #f9c837 #e29627 los bordes redondeados a 20px. 
Arriba de esta caja en la parte superior de forma centrada veremos un detalle un rectangulo negro de un 10% del ancho y 14px de alto, con los bordes redondeados al 50%, estara ubicado a 20 px del borde superior de la caja padre dorada
Abajo tendremos una caja negra con los bordes redondeados a 10px, la cual servira como pantalla del formulario, ira centrado y medirá el ancho del padre menos 40px y el alto del padre menos 60px.
- Dentro de la caja negra, arriba centrado tendremos un subtitulo (Letras bebas neus blanco regular) que dirá "ESCRIBE TU MENSAJE"
Luego una linea blanca de separador con el 80% del ancho y 1px de alto
Luego un titulo centrado (Lucitana en dorado regular) que dirá VIP BACKSTAGE
luego tendremos un texto a la izquierda (blanco roboto regular)Nombre
luego tendremos un input solo con bordes dorado de 1px, y el placeholder "Escribe tu Nombre, las letras irán en blanco regular y tamaño normal
luego tendremos un texto a la izquierda (blanco roboto regular)Email
luego tendremos un input solo con bordes dorado de 1px, y el placeholder "Escribe tu Email, las letras irán en blanco regular y tamaño normal
luego tendremos un texto a la izquierda (blanco roboto regular)Mensaje
luego tendremos un textarea solo con bordes dorado de 1px, y el placeholder "Escribe tu Mensaje, las letras irán en blanco regular y tamaño normal. tendrá 2 lineas de alto
luego tendremos un botón cuadrado en con fondo dorado y bordes blancos, y dirá "Enviar" en letras negras roboto regular

para las pantallas verticales la caja será del 90% del ancho y 80% del alto


Las imagenes de esta sección de comentarios las vemos en:
"./comentarios_horizontal.png"
"./comentarios_vertical.png"

# FOOTER
EL footer lo vas hacer acorde al diseño de esta web



# CAMBIOS Y AJUSTES
1. Sección Transición 1:
 - La capa de degradado dorado que esta bajo el gif vamos a reemplazarla por una imagen "./fondo-radial-gif.png" Ya que no se ve bien con css
 - La capa donde se encuentran las letras "RITMO" el svg ritmo.svg, hay que darle una transparencia de un 40%
 - El fondo del disco hay que darle una transparencia de un 50%

 2. Sección Sobre el General
  - En la segunda parte donde esta el texto, faltan palabras, el texto completo es:
  La Energía de esa
  Generación, Cada Baile
  y Alegría, hizo posible 
  este movimiento musical
  que aún vive en
  el Ritmo Latino
  - En la segunda parte en el texto las palabras "Energía", "Cada Baile", "y Alegría", "Ritmo Latino" tienen fuente arkipelago deben estar en color dorado #f3bb33

  3. Sección Galería
  - El subtítulo es "Un Legado Visual" y abajo tenemos el título "Galería" actualmente dice "Un Legado Visual" 
  - En la parte izquierda del carrusel de cards, tenemos el texto "Vive el recuerdo de una Época Dorada, donde "Época Dorada" esta en letras Lusitana, pero deben también estar en dorado #f3bb33
  - La parte izquierda del carrusel donde esta el texto, debe ser parte de toda la sección del carrusel, para que tenga el comportamiento de que al hacer scroll se mueva el carrusel de cards, pero tambien el texto se mueve a la izquierda y desaparece, no se queda estático
  - Al tener el mouse sobre el carrusel de imagenes, y al hacer scroll la página sigue hacia abajo, cuando estamos en esa sección debe moverse el carrusel dependiendo de la dirección del scroll. y en las pantallas verticales debe poder arrastrarse con el dedo el carrusel de izquierda a derecha y viceversa.

  4- Sección transición 2
   - La capa donde se encuentra el texto "SIGUE EL" el svg sigueel.svg, y "RITMO" ritmo.svg hay que darle una transparencia de un 40%

  5. Sección Historia
   - existe una sincronización correcta entre las lineas de arriba de los textos con las imagenes, pero debemos colocar las imagenes en el centro de la pantalla cuando estas aparezcan.
   - El botón de la derecha no esta cargandose: "derecha.svg"

  6. Sección de Redes
   - En el texto de la izquierda la palabra "Oficial" debe estar en fuente arkipelago y en color dorado #f3bb33
   - En la parte de la derecha el cassette y cada botón deben con una separación de 30 px, y ambos deben ir mas grandes pero con menos separación entre las lineas.
   - El subtitulo y el titulo deben ir centrados
   - El fondo de letras "SOCIAL" social.svg debe tener un poco mas de transparencia, un 50%

  7. Sección Comentarios
   -Esta sección para pantallas horizontales no importa que sobre pase el alto de la pantalla, ya que no se alcanza ver y se ha colocado un scrollbar dentro del formulario lo cual no queda optimo ni se ve bien, por lo tanto, el formulario puede abarcar el alto que necesite según su contenido.

  8. El Footer, debe usar el logo  logo_general.png no logo.png ya que fue cambiado


# OTROS CAMBIOS

Cuando especifico que un texto debe ir dorado es porque le aplicamos el color accent #f3bb33

