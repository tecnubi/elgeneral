#Vamos a realizar algunos ajustes y cambios en fonplata.md el cual es un archivo temporal que se va a mostrar en el periodo del mundial de futbol 2026, por lo tanto cualquier cambio en los estilos generales de las secciones del index, no deben modificarse, en dado caso se crearan estilos nuevos para fonplata.html  

los archivos de imagenes es decir la carpeta "challenge" se encuentra dentro de /public


# Sección Home

Hemos incluido:
ICONO AVATAR 
abajo a la derecha en la sección Home
Se cargará una imagen de un balón que adjunto como "./challenge/balon.webp" o "./challenge/balon.png" 

Este Avatar que ya esta funcionando, sin embargo en las pantallas verticales aparece encima del slide principal de cards y no se ve estético, por lo tanto va a ser mostrado en las pantallas verticales "portrait" en donde va el hero-footer, el hero-footer desaparece para que aparezca el avatar. centrado
para que no se vea montado sobre el banner que viene, hay que dar un section-spacer suficiente para que muestre el avatar, ya que el mismo es position absolute

# Popup con geolocalización
Anteriormente a los 8 segundos aparecia un popup de "Selecciona tu país".
Ahora se muestra una notificación en un botón lateral izquierdo, sin embargo quiero volver a mostrar el popup a los 8 segundos que cargue la página, eso puedes verlo en geolocalizacion.js