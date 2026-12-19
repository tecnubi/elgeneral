# nuevos requerimientos para el avatar y dialogo

Estos son nuevos cambios pensados en darle mayor riquezae impacto visual al avatar que hemos incorporado en la web, el objetivo de dicho avatar es ser un guia dentro de la navegación en la página, y hasta el momento funciona sin embargo se ve algo monotono, y queremos resaltar más su funcionalidad. 

Vamos a realizar los siguientes puntos:

1. Como los fotogramas del video que mostramos del avatar son parecidos, hace también parecer que el diálogo es el mismo en todas las secciones, cuando en realidad es distinto en cada sección, por ello vamos a hacer un efecto de aparición y desaparición del avatar.

Actualmente para que el avatar desaparezca el usuario debe dar clic o pulsar el botón de "X" Cerrar del avatar, y este se convierte en un botón fixed en el lateral derecho. Y el tiempo de carga al iniciar la escena principal del home es de 7 segundos. Ahora vamos hacer las siguientes modificaciones:

- El tiempo de carga para inicializar el avatar será de 4 segundos, después de haber cargado la escena principal del home, sin embargo para que este aparezca debemos asegurarnos que se ha cargado el video del avatar. 
- Al cerrar el avatar, vamos a crear un efecto como de una pequeña explosión, como si una nube difuminara rápidamente el avatar y desaparece progresivamente con su opacidad, el efecto debe ser rápido para que simule una pequeña explosión, eso hará que la mirada del usuario se de cuenta que el avatar aparece o desaparece. Antes de crear este efecto debes decirme si puedes realizarlo.
- Al aparecer será un efecto progresivo de opacidad y una pequeña escala, también para dirigir rapidamente la mirada del usuario al avatar.
- Al salir de cada sección se cerrará automáticamente con el efecto de desaparecer que hemos mencionado en el punto anterior, y al estar por 3 segundos en las demás secciones diferentes al home, el avatar aparecerá.
- Agregaremos un pequeño link muy sutil abajo a la derecha del avatar que diga, "no mostrar más", si el usuario lo marca entonces no se aparecerá en las demás secciones diferentes al home a los 3 segundos, sino solamente cuando den clic en el botón lateral del dialogo.

2. Vamos a crear un efecto de transición 
