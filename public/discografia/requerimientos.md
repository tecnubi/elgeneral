Los ultimos cambios realizados en esta web de El General fue agregar la sección de blog, en el cual hicimos los siguientes puntos:
- index.html una sección "BLOG / NOTICIAS DEL LEGADO" con unas cards de los últimos posts del blog.
- blog.html, una página de blog con filtros, artículo destacado y cards con todos los artículos del blog
- articulo.html el cual muestra el articulo completo con información relacionada, puedes ver una prueba de esto en la url https://elgenerallegacy.com/articulo.html?slug=la-historia-de-el-general

Ahora vamos a crear una nueva página discografia.html

Crea una página "Discografía" que muestre los álbumes de El General. 
La página debe mostrar los álbumes en forma de cards expandibles con los datos del disco: la portada del álbum, el título del álbum, la fecha de lanzamiento, el formato y los estilos. A su vez cada disco tiene una o mas canciones, por eso cada disco tendrá un expandible con la lista de todas las canciones.
Tendremos una página para mostrar la información del disco disco.html
Y tendrémos una página para mostrar la información completa de cada canción o tema (audio, letra, videos, información, etc)

la fuente de información la tomaremos del json "discografia/discos.json"

Para crear las páginas puedes basarte en los estilos
- index.html para la página discografia.html
- articulo.html para la página disco.html
- articulo.html para la página cancion.html

Adjunto las imágenes de El diseño en:
- discografia.html = "discografia/discografia.jpg"
- disco.html = "discografia/disco.jpg"
- cancion.html = "discografia/cancion.jpg"

Las imagenes te las explico a continuación:
## discografia.jpg - "Página principal de la discografía"

    - Títulos: "CARRERA ARTÍSTICA" (blanco)
               "Discografía & Música" (dorado lusitana)
    - Subtitulo: "Explora la carrera musical de El General, sus lanzamientos, historia de cada tema, letras, discos.

    # ESTILOS

-   `BEBAS_NEUE_TITLE_LARGE`: 80px, uppercase, letter-spacing: 4px.
-   `LUSITANA_ACCENT`: 40px, dorado lusitana.
-   `ROBOTO_SUBTITLE`: 16px, blanco, Roboto Light.

    ## Filtros

    - 4 Botones:
        * Todos (Al activarse se desactivan todos los demás)
        * Albums (Se puede activar junto con los otros 2, puedes activar por ejemplo Albums y Sencillos)
        * Sencillos y EPs (Se puede activar junto con los otros 2, puedes activar por ejemplo Albums y Colaboraciones)
        * Colaboraciones (Se puede activar junto con los otros 2, puedes activar por ejemplo Albums y Sencillos y EPs)
        Los botones activos se diferencian por el background dorado y letras negras, y los inactivos background con degradado oscuro, borde dorado y letras blancas
    - Buscar canción con un input, al escribir se actualizan los discos que contengan esos nombres de canciones

    ## Botón "Expandir Todo" y "Contraer Todo" en una nueva linea a la izquierda 

    ## Card de Disco Expandible
        La card contiene los siguientes datos:
        * Portada del disco (imagen)
        * Categoría (Album, Sencillo, EP, Colaboración) (Letras doradas, BEBAS_NEUE_SUBTITLE) (icono: categoria.svg)
        * Título del disco (Letras blancas, Roboto BOLD large)
        * AÑO (título en dorado) abajo contenido del año (letra blanca, Roboto bold small) (icono: year.svg)
        * TEMAS (título en dorado) abajo contenido de cant. de canciones (letra blanca, Roboto bold small)(icono: cant.svg)
        * Formatos (título en dorado) abajo contenido de los  formatos (letra blanca, Roboto bold small) cada uno con su ícono dependiendo (Casete (icono: casete.svg), LP (icono: vinilo.svg), CD (icono: cd.svg)) (icono: formats.svg)
        * Botón "Ver Info" (en color dorado) que lleva a la página disco.html con el id del disco

        Botón con ícono "Canciones" abajo de la card centrado. un toggle que expande o contrae la lista de canciones del disco (esos datos están en el json)

        ## LISTA DE CANCIONES tipo grid (expandible)
        * Títulos del grid (Tema, Duración, Letra, Spotify, Info)
        * Canciones que pertenecen al disco, comenzando con un botón de play (icono play.svg) y el título de la canción, luego la duración (icono duracion.svg), un botón con el ícono de letra (Abre un popup con la letra de la canción) (icono letra.svg), spotify (icono spotify.svg) y info que lleva a la página cancion.html con el id de la canción
        
        los discos se cargarán con scroll infinito. (8 discos por página)

    ## Popup Letra de Canción
        en el json las letras apuntan a un archivo .md 
    
## discos.jpg - "Página principal de cada disco"

    ## Migas de pan

    ## Card principal
        * Imagenes (Una imagen en grande y abajo un tumbnail pequeño con las otras imagenes del disco) al hace clic en la imagen grande se abrirá un popup

        * Categoría (Album, Sencillo, EP, Colaboración) (Letras doradas, BEBAS_NEUE_SUBTITLE) (icono: categoria.svg)
        * Título del disco (Letras blancas, Roboto BOLD large)
        * AÑO (título en dorado) a la derecha en la misma linea contenido del año (letra blanca, Roboto bo  ld) (icono: year.svg)
        * TEMAS (título en dorado) a la derecha en la misma linea contenido de cant. de canciones (letra blanca, Roboto bold) (icono: cant.svg)
        * Formatos (título en dorado) a la derecha en la misma linea contenido de los  formatoso (letra blanca, Roboto bold) cada uno con su ícono dependiendo (Casete (icono: casete.svg), LP (icono: vinilo.svg), CD (icono: cd.svg)) (icono: formats.svg)
        
        En la sección de la derecha de la card:
        * Estilos Musicales (icono: estilos.svg) (título en dorado) abajo contenido de los estilos musicales (letra blanca, Roboto bold) separados por comas 
        * Master / Sello (icono: master.svg) (título en dorado) abajo contenido del master (letra blanca, Roboto bold)
        
        ## LISTA DE CANCIONES tipo grid
        * Título "Canciones" con ícono (canciones.svg) (Bebe Neue, dorado)
        * Títulos del grid (Tema, Duración, Letra, Spotify, Info)
        * Canciones que pertenecen al disco, comenzando con un botón de play (icono: play.svg) y el título de la canción, luego la duración (icono: duracion.svg), un botón con el ícono de letra (Abre un popup con la letra de la canción) (icono: letra.svg), spotify (icono: spotify.svg) y info que lleva a la página cancion.html con el id de la canción

         ## LISTA DE Créditos (cards)
        * Título "Créditos" con ícono (creditos.svg) (Bebe Neue, dorado)
        * card que contiene: Imagen a la izquierda y a la derecha el nombre y el rol del crédito

         ## LISTA DE VIDEOS
        * Título "Videos" con ícono (videos.svg) (Bebe Neue, dorado)
        * Vista de youtube de los videos de las canciones del disco, cada uno con su miniatura y abajo el título

## cancion.jpg - "Página principal de cada canción"

    ## Migas de pan

    ## Card principal
    A la izquierda una imagen predeterminada "iconos/imagen_canciones.png"
    A la derecha de la imagen:
    Titulo "Canción" con icono (cancion.svg) (dorado,Bebas Neue Bold)
    Nombre de la canción (Blanco, large, Roboto Bold)
    "Album" con ícono (categoria.svg) en dorado, a la derecha el nombre del disco, se puede ir al disco con un enlace a disco.html?id=xxx
    "Año" con ícono (year.svg) en dorado, a la derecha el año (letra blanca, Roboto bold)
    "Duración" con ícono (duracion.svg) en dorado, a la derecha la duración de la canción (letra blanca, Roboto bold)

    En la parte de abajo de la card ocupará todo el ancho de la card:
    Botón Play (play.svg) (ícono en dorado toggle con pause) "Play" una linea de tiempo para reproducir la canción, a la derecha los segundos transcurridos.

    ## Sección Letra
    título "Letra" con ícono (letra.svg) (Bebe Neue, dorado) a la izquierda y al final a la derecha un ícono de "Copiar" (copiar.svg)
    * Canva con la letra de la canción, del archivo .md (la letra debe ser tipo mono)

    ## Sección Videos
    título "Videos" con ícono (videos.svg) (Bebe Neue, dorado)
    * list de videos que pertenecen a la canción
    
    ## Sección Información
    título "Información" con ícono  (datos_interes.svg) (Bebe Neue, dorado) a la izquierda 
    * Información adicional de la canción en un canva con la información del .md en caso de que exista

        
## Iconos
Todos los iconos de las imagenes o del diseño los encontramos en "discografia/iconos"