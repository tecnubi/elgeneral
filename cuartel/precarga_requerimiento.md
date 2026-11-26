Actúa como un desarrollador frontend experto. Necesito implementar un preloader animado de alta gama y ultra liviano para la web oficial "El General Legacy". 


Actualmente tenemos un preloader que espera a que cargue la escena y archivos escenciales asi como vemos en "/cuartel/actual.jpg" que tiene un logo en el medio y abajo una barra de progreso. Necesito que el prealoder sea mas vistoso y animado, por lo tanto dejaremos la barra de progreso abajo, pero en la zona central crearemos una animación a partir de 2 svg, un ojo y un sombrero, la idea de la animación es que parezca que el ojo viene del pasado y el sombrero es la actualidad, por lo tanto desde atrás aparecerá el ojo, parpadeará desaparecerá y desde lejos aparecerá el sombrero que se iluminará con un resplandor. Detrás de ellos habrá un texto grande con transparencia que comenzará con "1990" y a medida que ocurre la animación entre el ojo y el sombreró ira aumentando un contador rapidamente hasta llegar a "2026" cuando el sombrero se ilumina. 

El preloader debe utilizar dos archivos SVG locales independientes ya existentes en el proyecto (`ojo.svg` y `sombrero.svg`) y lograr una transición fluida basada en profundidad y revelación de archivo histórico.


### Especificaciones de Animación  (Keyframes sincronizados de 4.5s):
Mientras carga la escena, si el internet es rápido y ya se han cargado los archivos igualmente debe completarse la animación antes de mostrar la escena

los svg los encontramos en 
"/avatar/ojo.svg"
"/avatar/sombrero.svg"