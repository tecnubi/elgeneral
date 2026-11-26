#Vamos a crear un index paralelo que se va a llamar challenge.html en el cual haremos ciertos cambios ya que en el sitio web durante junio en el mundial de futbol se realizarán campañas de marketing con un reto challenge, ya he creado el archivo challenge.html 

los archivos de imagenes es decir la carpeta "challenge" se encuentra dentro de /public


# 1- El archivo challenge.html es el que vamos a modificar

La sección de transicion-1 la vamos a quitar, en su lugar vamos a colocar un banner horizontal promocional y una sección challenge. El cual debe ser incluido en el menú.

# Estilos generales
Para varias secciones vamos a hacer unas cards con un estilo entre negros y dorado que llamaremos de la siguiente manera:

Cuadro de texto degradado con borde dorado
#31302f a #020202
Borde de 2 px con degradado #f8e193, #d7b055, fbe8ae
Borde redondeado de 10px

Cuadro de texto degradado con borde dorado y flecha
tiene los mismos estilos pero con una flecha hacia abajo centrado

# Sección Home

Se va a incluir:
ICONO AVATAR 
irá abajo a la derecha en la sección Home
Se cargará una imagen de un balón que adjunto como "./challenge/balon.webp" o "./challenge/balon.png" 
ocupa un alto de un 20% del alto de la pantalla vh y el ancho tambien de 20% de la pantalla vh, con posicion absouta abajo a la derecha.

arriba del balon ira un cuadro de texto degradado con borde dorado y flecha hacia abajo "Dialogo" en el cual vamos a incluir varios textos que se mostrarán en forma de animación en bucle, como un dialogo, el tendra un poco mas de ancho que el balón al menos un 25% del alto de la pantalla vh. y un alto de un 20% del alto de la pantalla, con un gap entre el balón y el cuadro de dialogo con la flecha, de 20px. la flecha debe ser parte del cuadro de dialogo por lo que debe tener el mismo borde, usando after o before.

El dialogo será el siguiente, en texto roboto, color #fbe8ae letras pequeñas, centrado:
Dialogo 1: "El General te lleva al “Viaje de
tus sueños” con este nuevo challenge.
#VamosAGanarChallenge"
Dialogo 2: "Sigue los pasos del challenge, comparte 
tus videos y podrás ser uno de los 
ganadores"
Dialogo 3: "Podrás ganar un viaje todo pagado 
para ti y un acompañante en cualquier
parte del mundo"
Dialogo 4: "Este evento es patrocinado por:
FonPlata 'Logo de FonPlata centrado'" El logo lo encontramos en "./challenge/fonplata.webp" o en su defecto "./challenge/fonplata.png
Loop se repite al primer dialogo, la entrada de cada texto de dialogo debe tener una animación de entrada suave con una duración de 500ms
Cada dialogo debe durar 3000ms de permanencia

Tanto el cuadro como el balón al hacer clic, se irá a las nueva sección challenge.


# Banner Horizontal "Viaje de tus sueños"
Es un banner publicitario que irá debajo del home, exactamente donde quitamos a transición 1.
Ocupa el 100% del ancho de la pantalla y el alto ira en auto ya que el fondo es una imagen fija

El Fondo será la imagen "./challenge/banner-horizontal.webp
 o en caso el navegador no tenga soporte para webp se tomará la imagen "./challenge/banner-horizontal.jpg

El banner llevará un titulo centrado, una descripción centrada
y un botón centrado
TITULO 2 lineas, Bebas Neue muy grande color #f3bb33 y borde blanco
¡EL GENERAL TE LLEVA AL
VIAJE DE TUS SUEÑOS!

Descripcion 3 linea: Roboto regular color blanco, con algunas palabras en accent #f3bb33
"Participa en el #VamosAGanarChallenge (el hashtag debe ir en accent color) y gana
1 semana para 2 persona en cualquier lugar del mundo"
"#MenosALaLuna" esta linea la fuente es pequeña y "LaLuna" van en accent color

Botón: texto "¿CÓMO PARTICIPAR? en color #0c0c0c bebas neue grande
fondo: #f3bb33 y borde blanco, detras un shadow con con un 50% de opacidad #f3bb33 y un difuminado de 10px, como un resplandor detras del botón.

Al lado derecho del título, como un absolute vamos a colocar la imagen de un pasaje y un texto a su derecha. 
el pasaje es un icono en dorado que encontramos en "./challenge/boletos.webp" o en su defecto si no carga con "./challenge/boletos.png" que ocupará un tamaño de un 30% del alto del banner, el pasaje va a estar flotando con un movimiento suave, como si estuviera volando
El texto será 
"Primer Premio:
Viaje para 2
(1 semana)" 
centrado, roboto semi bold, color blanco, letras pequeñas. "Primer Premio" va en color accent #f3bb33

Tanto el texto del título, como la descripción como el botón como el icono de pasaje deben tener una entrada en efecto al hacer scroll suave y cada una con un timing distinto

# Sección challenge

Sección que ocupa todo el ancho de la pantalla y la altura dependiendo de los elementos que tenga dentro

El fondo que usaremos es una imagen con transparencia que ocupará todo el ancho, y el alto será automático,  

la sección Challenge tendra las siguientes partes:

1. Área de Titulo con los mismos estilos que los titulos de las demás secciones de la web:
Subtitulo: VAMOS A GANAR (Bebas neue blanco)
Titulo: El Challenge (Dorado con degradado, lusitana letras super grandes)

A la derecha del titulo un cuadro de texto absoluto con un logo "El Viaje de tus sueños" 

2. Área de explicación del Challenge

Un cuadro con un margen en sus 4 lados, el background #0c0c0c con un 45% de opacidad, borde con degradado dorado de 2px, borde redondeado de 10px. Debe estar el cuadro centrado 

Dentro del cuadro:
Titulo: ¡SÚMATE AL RETO, EN 4 PASOS! (bebas neue blanco, las palabras "4 PASOS" en accent color, letras grandes)

debajo van 4 cards, el estilo de las cards será "Cuadro de texto degradado con borde dorado" con un overflow  hidden

a. Card 1
A la izquierda de la card mostramos una imagen de ícono 
"./challenge/icono1.webp" o "./challenge/icono1.png"

A la derecha:
Titulo (Bebas Neue, blanco), 2 lineas
"PASO 1: PREPARA
EL AUDIO
(La palabra "PASO 1" en accent color)
Descripción (Roboto, color blanco, letras pequeñas)
'Pon la canción oficial
“VamosAGanar”...
SEÑOOOREESSS'

b. Card 2
A la izquierda de la card se muestra una imagen
"./challenge/icono2.webp" o "./challenge/icono2.png"

 a la derecha:
Titulo (Bebas Neue, blanco), 2 lineas
"PASO 2: ¡LANZA
EL GLOBO!"
(La palabra "PASO 2" en accent color)
Descripción (Roboto, color blanco, letras pequeñas)
'Comienza cuando el 
globo esté en el aire'

c. Card 3
A la izquierda de la card se muestra una imagen
"./challenge/icono3.webp" o "./challenge/icono3.png"
Abajo del icono un botón centrado "5 TOQUES"
el botón lleva el mismo estilo que el botón "Cómo Participar" pero en pequeño.

a la derecha:
Titulo (Bebas Neue, blanco), 2 lineas
"PASO 3: ¡QUE
NO CAIGA!"
(La palabra "PASO 3" en accent color)
Descripción (Roboto, color blanco, letras pequeñas)
'Pásalo a tu familia o has
toques individuales (min. 5 toques)
Prohibido las manos'


d. Card 4
A la izquierda de la card se muestra una imagen
"./challenge/icono4.webp" o "./challenge/icono4.png"
Abajo del icono un botón centrado "GOOOOOLL"
el botón lleva el mismo estilo que el botón "Cómo Participar" pero en pequeño.

a la derecha:
Titulo (Bebas Neue, blanco), 2 lineas
"PASO 4: ¡EL 
CIERRE!
(La palabra "PASO 4" en accent color)
Descripción (Roboto, color blanco, letras pequeñas)
'Patea el globo a donde estan grabando y 
celebra un GOOOOLLLLLs'

Abajo de las cards centradas un cuadro de texto, roboto blanco regular que dirá:
"Sube tu video a Tiktok, Instagram, Facebook o Youtube"


3. Área de NORMAS Y CRITERIOS
En Pantallas horizontales, se mostrarán 2 cuadros uno a la izquierda y uno a la derecha. 

a. Cuadro Normas para participar
Mismo estilo que el cuadro de explicación del challenge
Titulo: NORMAS PARA PARTICIPAR 
(en BEBAS NEUE blanco Centrado)
    2 Columnas de listas con cada norma, cada una tendrá un icono pequeño a la izquierda un check dorado: "./challenge/check.svg"
    Columna 1:
    - Seguirnos en Instagram, Tiktok, 
    Facebook y Youtube
    - Usar el Audio Oficial 
    “Vamos a Ganar”
    - El contenido NO debe ser 
    generado por IA
    - Agregar los hashtags oficiales
    #ElGeneral #VamosAGanar#Mundial2026 #BancoMundial#FonPLata #BID 
    (Los hashtag van en accent color)
    Columna 2: 
    - Etiquetar la cuenta Oficial de 
    El General
    - Publicar el video en la plataforma
    de su preferencia
    - Agrega el tema “Vamos a Ganar” 
    a tu Play List OPCIONAL
    Spotify - Youtube Music
    Apple Music - Amazon Music
    Deezer
    (La lista de plataformas musicales van en accent color)

b. Cuadro Criterios de Selección
Mismo estilo que el cuadro de explicación del challenge
Titulo: CRITERIOS DE SELECCIÓN
(en BEBAS NEUE blanco Centrado)
    Se mostraran 2 textos cada uno con un icono cada texto estara uno a la izquierda y el otro a la derecha, ambos centrados, y con un icono grande a la izquierda de cada texto, los textos seran en Bebas neue, blanco, letras grandes
    Texto columna 1:
    Icono de foco: "./challenge/icono5.webp" o "./challenge/icono5.png"
    "CREATIVIDAD
    Y ORIGINALIDAD" 
    Texto columna 2:
    Icono de redes: "./challenge/icono6.webp" o "./challenge/icono6.png"
    "IMPACTO
    Y REACCIONES" 

    Abajo de ambas columnas, se mostrará un texto centrado, roboto semi bold, blanco, letras grandes
    "Del Challenge a la Gran Final"
    Debajo iran 4 pasos separados por flechitas dorado, los textos centrados:
    "Participantes  
       VIDEOS"      --> 
       "Jurado      
    Seleccionador"  -->
    "Votación       
    Pública"        -->
    "Anuncio 
    Premios"

c. titulo centrado en letras grandes dorado bebas neue 
¿ESTÁS LISTO/A PARA GANAR EL VIAJE DE TUS SUEÑOS?
subtitulo en roboto blanco, letras regulares
"Graba tu Video ahora y súmate al #VamosaGanarChallenge"
(El hashtag va en color accent, las otras palabras en color blanco)

d. Un Botón centrado con resplandor en dorado.
el mismo estilo que el botón del banner.
texto del botón: "¡PARTICIPAR AHORA!"
(El texto va en BEBAS NEUE negro, letras grandes)

# Archivos modelo:
Tenemos una vista de como debe quedar el Banner y la sección "Challenge" que incluimos en :
del Avatar de la sección Home abajo a la derecha (Balón + Dialogo):
"./challenge/avatar.png"
Del banner horizontal:
"./challenge/banner.png"
De la sección Challenge:
"./challenge/challenge.png"
