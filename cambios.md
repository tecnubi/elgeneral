# Cambios en la web
## Objetivos
Se agregará una sección de votaciones, después de la sección Transicion-1, la cual redigirirá a otro html que tendrá el centro de votación
Ambas secciones, "Votaciones", y la página "Centro de votación"
deben ser responsivas, por lo tanto, especificaré como será el comportamiento para pantallas horizontales y para pantallas verticales:

## Votaciones
En la web principal, vamos agregar la sección de votaciones la cual tendrá 4 cards, con los ganadores de 4 redes sociales (tiktok, instagram, facebook y youtube), en las pantallas horizontales se mostraran 2 filas de 2 columnas de cards, y en las pantallas verticales se mostrarán 4 filas de 1 columna de cards, detras hay un fondo con un video. El fondo debe tener un efecto parallax, en pantallas horizontales el fondo o video debe moverse mas lento que el scroll, y en las pantallas verticales, al mostrarse 1 card a la vez , el fondo debe moverse mas lento que el scroll, para que se vea un efecto de que el fondo permanece mientras esta en esa sección.

Cada Card tiene un marco decorativo que será una imagen png con transparencia, abajo de ese marco debe existir la foto del ganador, con estas especificaciones segun la proporción y el tamaño del marco
La imagen del ganador ocupa un 60% del ancho y un 40% del alto del marco
Estará ubicada en un 20% a la izquierda, para centrarse
Y un 16.87% del top para estar en su ubicación exacta detras de su marco

los marcos los encontramos aqui:
marco 1 Tiktok: "./votaciones/marco-tiktok.png"
marco 2 Instagram: "./votaciones/marco-instagram.png"
marco 3 Facebook: "./votaciones/marco-facebook.png"
marco 4 Youtube: "./votaciones/marco-youtube.png"

Las imagenes de los jugadores detras de cada marco las encontramos en:
imagen de tiktok: "./votaciones/cuadro1.jpg"
imagen de instagram: "./votaciones/cuadro2.jpg"
imagen de facebook: "./votaciones/cuadro3.jpg"
imagen de youtube: "./votaciones/cuadro4.jpg"

Arriba del marco tambien vamos a generar el titulo
con letras Bebas neue, "GANADOR DE" en blanco "TIKTOK" en dorado color-accent #f3bb33
Luego un subtitulo: Nombre: en blanco, y el nombre del ganador en dorado #f3bb33
Luego un subtitulo: Red social: en blanco roboto. y el nombre de la red social en blanco
Luego una descripción centrada, con letras mas pequeñas con un color color-aux #333333

Abajo de los mismos subtitulos colocaremos un boton que diga "IR A VOTAR", este boton tendrá un color de fondo dorado y un color de texto negro, sin borde redondeado, cuando el mouse pase por encima del boton cambiará de color a un dorado mas claro, cuando se aleje del boton volverá a su color original

La imagen de ejemplo de cómo debe quedar esta sección la encontramos en:
"./votaciones/votaciones.png"

## Centro de votación

Sera un nuevo html
En el header colocaremos arriba a la izquierda el logo del general "logo_general.png", a la derecha el titulo "CENTRO DE VOTACION" con letras Bebas neue, en color dorado, y a la derecha un boton que diga "IR A LA WEB" con letras sans serif, color blanco y un borde dorado, este boton llevará a la web principal

Bloque 1: Instrucciones Superiores
Ubicado en la parte superior izquierda de la pantalla, sirve para dar contexto inmediato antes de interactuar con el carrusel.

Texto de Instrucciones (Arriba a la izquierda): * Contenido: "Seleccione uno de los participantes y haga clic en votar."

Estilo: Fuente tipográfica Sans-serif limpia (ej. tipografía Roboto), tamaño mediano, color blanco suavizado o gris claro (#E0E0E0) para que no compita con los títulos principales. Puede incluir a la izquierda un pequeño icono de una mano haciendo clic o una flecha apuntando hacia abajo en color dorado.

Botón Principal de Voto (Centrado Superior):

Ubicación: Alineado perfectamente al centro horizontal, justo arriba del carrusel de tarjetas.

Estado Inactivo (Por defecto): Fondo gris oscuro texturizado o negro con borde gris (#333333), texto "VOTAR" en color gris apagado. Esto indica visualmente que no se puede avanzar hasta seleccionar un participante.

Estado Activo (Se enciende al seleccionar una tarjeta): Fondo color dorado brillante (#F39C12), texto "VOTAR" en color negro sólido, tipografía en mayúsculas, negrita y de estilo deportivo (Bebas Neue). Añadir un sutil efecto de resplandor (glow) dorado alrededor del botón para denotar energía.

Bloque 2: Carrusel (Slide) de Tarjetas Interactivas
El núcleo visual de la pantalla. Es una fila horizontal de tarjetas que sobresalen por su minimalismo al no tener un marco contenedor tradicional que las encierre a todas.

Comportamiento de las Tarjetas (Cards):

Al hacer clic en cualquier parte de la tarjeta o en su borde, se selecciona automáticamente.

Tarjeta No Seleccionada: Fondo negro translúcido (#141414) con una opacidad del 80% para que se intuya el fondo del estadio. Borde fino color gris oscuro (#2A2A2A).

Tarjeta Seleccionada: Fondo negro con un ligero tinte dorado (#1A1813). El borde cambia a un color dorado brillante de 2px de grosor.

Elementos Internos de cada Tarjeta (De arriba a abajo):

Radio Button Gigante (Arriba a la izquierda): Un círculo que simula el botón de selección. Si la tarjeta no está seleccionada, es un aro gris vacío. Si está seleccionada, el aro se vuelve dorado y se rellena con un punto dorado en el centro.

Nombre del Participante (Título): Ubicado al lado del radio button. Fuente grande, color blanco (o dorado si está seleccionada), tipografía robusta. lusitana.

Etiqueta de la Plataforma: Justo debajo del nombre. Un pequeño rectángulo (badge) con fondo oscuro que dice en mayúsculas la red social de donde proviene. Ej: GANADOR DE TIKTOK.

Contenedor de Video (Área Multimedia): Un rectángulo vertical u horizontal (formato híbrido adaptable) que muestra la miniatura del video del participante haciendo dominadas.

Barra de Controles Multimedia (Integrada al pie del video): Una franja negra translúcida en la base del video con 4 iconos vectoriales estilizados en color blanco o dorado:

Play/Pause: Icono tradicional de reproducción.

Repetir: Flecha circular de loop.

Escuchar Audio: Icono de nota musical o ecualizador (para aislar la pista remasterizada de El General).

Agrandar: Flechas diagonales hacia afuera para expandir el video a pantalla completa.

Descripción Inferior: Texto en letra muy pequeña (12px), color gris claro, que detalla brevemente el logro del participante en su red social (ej: "El Short más visto de la semana con alta creatividad").

Bloque 3: Sección Informativa (Normas y Penalizaciones)
Aparece visualmente abajo del carrusel una vez que se activa el flujo del voto. Está diseñado en dos columnas simétricas con un estilo muy limpio y tipografías grandes.

Columna Izquierda: NORMAS DEL JUEGO (Fair Play)

Cabecera: Título "📜 NORMAS DE TRANSPARENCIA" en color verde vibrante (#2ECC71) o dorado.

Cuerpo: Lista con viñetas en color blanco. Los textos explican el límite de un voto por persona y la obligatoriedad de usar el audio oficial de "Vamos a Ganar". Las primeras palabras de cada punto van resaltadas en negrita dorada.

Columna Derecha: PENALIZACIONES (Tarjeta Roja)

Cabecera: Título "🟥 PENALIZACIONES" en color rojo advertencia (#E74C3C).

Cuerpo: Lista con viñetas que detalla la descalificación inmediata por el uso de bots, sistemas de automatización o campañas de odio/difamación entre comunidades de usuarios.

Bloque 4: Formulario de Formalización del Voto
Un bloque centralizado, limpio y elegante con esquinas redondeadas, diseñado para capturar los datos de manera segura.

Campos del Formulario (Inputs): Cada campo consta de una etiqueta al lado izquierdo en color blanco y un cuadro de texto al derecho con fondo gris muy oscuro (#222222) y bordes limpios.

Nombre Completo: Espacio para texto simple.

Correo Electrónico: Cuadro de texto con un texto de sugerencia (placeholder) tenue que dice "ejemplo@correo.com".

WhatsApp / Celular: Campo optimizado que incluye visualmente una pequeña bandera del país o el texto +Código.

Mensaje de Apoyo (Opcional): Un cuadro de texto más alto (textarea) para que el votante escriba un mensaje de aliento de hasta dos líneas.

Código de Validación y Captcha: Una casilla especial dividida en dos: a la izquierda, un recuadro con un código gráfico distorsionado en dorado (ej: G-2026) y a la derecha el campo vacío para que el usuario lo transcriba. Abajo, el check clásico cuadrado de seguridad: “⬜ No soy un robot”.

Botón Final de Envío: Un botón grande, idéntico en estilo al botón de votar superior (dorado brillante, letras negras, tipografía deportiva), con el texto: "CONFIRMAR MI VOTO ⚽".

Bloque 5: Interfaz de Confirmación Exitosa (Pop-up o Tarjeta de Éxito)
Esta es la sección que se muestra inmediatamente después de presionar el botón de confirmación, reemplazando el formulario.

Caja de Éxito: Un recuadro con un fondo verde oscuro ecológico y elegante (#1B2E1E) con un borde verde brillante (#2ECC71).

Título Principal: "¡VOTO REGISTRADO CORRECTAMENTE!" en letras grandes, mayúsculas y color verde brillante.

Subtítulo/Descripción: "Tu apoyo ha sido contabilizado de forma segura bajo el protocolo Fair Play. Hemos enviado un correo de confirmación a tu bandeja de entrada." (Texto en color blanco suave).

Botones de Compartir Sociales: Al fondo de esta tarjeta, tres botones circulares o rectangulares pequeños y modernos con los logotipos vectoriales de WhatsApp, Facebook e Instagram bajo el rótulo "Comparte esta votación:", invitando a la viralidad orgánica.

En el fondo igualmente se mostrará el mismo video que la sección "Votaciones" pero con un efecto de desenfoque.

En todos los casos tener en cuenta el Responsive Design, asegurando que se adapte correctamente a diferentes tamaños de pantalla, desde dispositivos móviles hasta pantallas grandes.

El ejemplo de cómo deberia quedar la adjunto aqui:
"./votaciones/centro-votaciones.jpg"

el video de fondo lo podemos ver aqui: "./votaciones/votaciones.mp4"

Los videos para las cards de los participantes las encontramos en: "./votaciones/videos/video1.mp4"
"./votaciones/videos/video2.mp4"
"./votaciones/videos/video3.mp4"
"./votaciones/videos/video4.mp4"

