# Módulo de avatar guia
Vamos a desarrollar un avatar que servirá de guia en varias partes de la web, el cual contará con los siguientes elementos: 
- Un circulo que contendrá un video webm con transparencia
- Un cuadro de diálogo, dinámico que mostrará un texto e irá cambiando dependiendo de las acciones del usuario o de la seción de la web
- Un botón de cerrar

Actualmente en la web tenemos en el home un slider central, y 2 botones laterales globales, uno a la izquierda y otro a la derecha: 
btn-lector a la izquierda y btn-tema a la derecha, que al hacer clic en cada botón se desplaza un panel. 

En el caso para el dialogo que hemos llamado avatar primero será un botón contraido debajo de "btn-tema" a la derecha, que mostrará un botón con un ícono svg "./avatar/mensaje.svg"
 que va a parpadear los primeros 7 segundos y va aparecer el avatar con su botón y el cuadro de diálogo dando el mensaje, si el usuario cierra en el botón de cerrar, va haber un efecto adecuado animado para desaparecer y volver aparecer el botón de diálogo a la derecha. 
 Es decir, cuando no se esta mostrando el dialogo con su avatar, se mostrará el botón a la derecha. y al hacer clic en ese botón desaparecerá pero se mostrará el diálogo con su avatar en video y el botón. Con un efecto animado de aparecer y desaparecer.

 He creado un diseño de el home de la web, de cómo debe quedar y puedes examinarlo en "./avatar/Ejemplo-home.png"

 El diálogo que consta de:
 - cuadro de diálogo con el texto
 - círculo con el video
 - botón de cerrar

 puedes verlo en diseño en "./avatar/ejemplo-dialogo.png"

 el video inicial de ejemplo lo encontramos en "./avatar/avatar.webm" 
 este video tiene una proporción cuadrada 1/1, para que se haga más fácil el maquetado en css, puede ser contenido en un cuadrado y un círculo dentro puede ser la máscara que contenga y muestre el video. Que debe reproducirse de forma automática sin audio y sin botones de control, y deberá repetirse automáticamente

En el cuadro de diálogo mostraremos el siguiente texto inicial:
"Hola! te doy la bienvenida al Cuartel Musical de El General, yo seré tu guía"
"Dime, que te gustaría ver del legado de El General?"
"1- Mural de Anécdotas
 2- Galería
 3- Biografía
 4- Historia"
"5- Discografía
 6- Blog/Noticias
 8- Repositorio
 9- Contactarme"

 El diálogo debe ser dinámico, se debe mostrar con una animación que muestre el texto como si se estuviera escribiendo, esperar algunos segundos y cambiar al siguiente texto, en el caso de los menú deben ser links de la web.
 El cuadro de diálogo debe tener 2 botones de flecha sutiles a la izquierda y derecha para que el usuario pueda navegar al texto anterior o el siguiente.

 