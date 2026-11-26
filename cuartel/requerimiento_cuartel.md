# Home (Escena Cuartel Musical de El General)

En la sección home vamos hacer una nueva presentación, la actual no la vamos a eliminar sino la vamos a dejar más abajo, esta hoja de requerimientos te explica cada detalle de cómo debe ir esta nueva sección home de presentación de la web.

vamos hacer una escena de un cuartel, con unas paredes en perspectiva, un piso, y una serie de objetos que constituyen toda la escenografía. Para poder lograrlo vamos a trabajar por capas de profundidad. del 1 en adelante, donde la capa 1 viene siendo la capa más lejana o profunda. puedes ver el ejemplo de cómo debe quedar esta escena en la imagen "./cuartel/escena.jpg"

Cómo puedes ver el header queda sin cambios, tal cómo esta ahora, y la escena del home es de orientación horizontal, te describo la escena de la siguiente manera: 

- Piso al fondo, abajo, ancho completo
- Paredes en perspectiva, abajo, ancho completo
- Objetos:
  A LA IZQUIERDA:
  * Una Cartelera (ANÉCDOTAS)
  * Un mueble o mesita 
  * Un tocadisco (DISCOGRAFÍA)
  * Un Baúl (ARCHIVOS / REPOSITORIO)
  * Una Lampara
  AL CENTRO:
  * Un escritorio
  * Una silla a la izquierda
  * Una silla a la derecha
  A LA DERECHA
  * Un estante o mueble tipo biblioteca de libros (HISTORIA)
  * Unas fotos en la pared (GALERÍA)
  * Un mueble de madera
  * Unos trofeos (CURIOSIDADES)
  * Un radio militar
  * Un teléfono (CONTÁCTANOS)

POSICIONES Y PROFUNDIDADES
Todas las posiciones estan sobre un contenedor de tamaño: 1920px ancho x 855px alto, por lo tanto para crear el responsive en diferentes pantallas se deberá calcular en base al porcentaje. manteniendo la misma proporción. Voy a colocar un z-index con una diferencia de 10 entre cada capa porque más adelante se irán agregando nuevas capas.

Capa 1:
Fondo negro del body

Capa 2: Piso "./cuartel/piso.png" z-index: 10

Capa 3: Paredes en perspectiva  "./cuartel/paredes.png"
 z-index: 20


LADO IZQUIERDO
Capa 4 : z-index : 40
"./cuartel.cartelera.png" posición left: 420px; bottom: 395px;
Capa 9 : z-index : 90
"./cuartel.mueble1.png" posición left: 102px; bottom: 18px;
Capa 13 : z-index : 130
"./cuartel.baul.png" posición left: 230px; bottom: 60px;
Capa 14 : z-index : 140
"./cuartel.tocadisco.png" posición left: 166px; bottom: 291px;
Capa 15 : z-index : 150
"./cuartel.lampara.png" posición left: 13px; bottom: 23px;

CENTRO
Capa 7 : z-index : 70
"./cuartel.escritorio.png" posición calcular (al centro) bottom: 120px;
Capa 16 : z-index : 160
Silla izquierda
"./cuartel.silla.png" posición calcular (del centro -70px para mover a la izquierda) bottom: 30px;
Capa 17 : z-index : 170
"./cuartel.silla.png" la silla debe voltearse - posición calcular (del centro +70px para mover a la derecha) bottom: 30px;

LADO DERECHO
Capa 5 : z-index : 50
"./cuartel.estante.png" posición bottom: 170px; right 545px;
Capa 6 : z-index : 60
"./cuartel.fotos.png" posición bottom: 427px; right 120px;
Capa 8 : z-index : 80
"./cuartel.mueble2.png" posición right: 0px; bottom: 0px;
Capa 10 : z-index : 100
"./cuartel.trofeos.png" posición bottom: 327px; right 367px;
Capa 11 : z-index : 110
"./cuartel.radio.png" posición bottom: 285px; right 226px;
Capa 12 : z-index : 120
"./cuartel.telefono.png" posición bottom: 249px; right 74px;

TITULO
Capa 20 : z-index : 200
El título consta de 2 lineas
"Cuartel Musical de" Letras grandes
"El General" Letras extra grandes

se usará la fuente "mistral" que podemos encontrar en 
"./cuartel/fuentes/mistral.otf"
"./cuartel/fuentes/mistral.wof"
"./cuartel/fuentes/mistral.wof2"

usarémos un degradado inclinado de arriba a abajo a la derecha para el título: 
#e5a66f
#f2c479


Para el maquetado responsive usaremos las siguientes reglas:
la sección home:
Para las pantallas horizontales, se tomará el 100% del ancho con la proporción del tamaño de la escena 
Para las pantallas que son verticales, se tomará el 100% del alto menos el alto del header. y como la proporción de la escena es horizontal debemos hacer la funcionalidad que se cargue el centro pero que pueda deslizarse hacia la izquierda y hacia la derecha con una buena experiencia al usuario, que permita arrastrar facilmente a los lados, y que el usuario sepa que puede  arrastrar ya sea con el mouse o con el dedo.

HOVERS
Algunos objetos serán el link a otras secciones de la web:
* tocadisco "discografia.html"
* cartelera a la izquierda "anecdotas.html"
* baul "archivos.html"
* biblioteca de libros a la derecha "biografia.html"
* trofeos "curiosidades.html"
* fotos en la pared a la derecha "galeria de index.html"
* teléfono "contactanos de index.html"
 Todos estos objetos al hacer hover tendrán un resplandor con el color #ffe1ad al 75% de  opacidad con un difuminado de 5px
 Arriba de estos objetos se verá un texto con el título:
 "DISCOGRAFIA"
 "ANECDOTAS"
 "ARCHIVOS / REPOSITORIO"
 "HISTORIA" 
 "CURIOSIDADES"
 "GALERIA"
 "CONTACTANOS"
 estos textos usarán la fuente Bebas Neue color #c49576, con una sombra. Y cuando no tengan el hover se verán los textos con una opacidad al 30%.

 










