# ESPECIFICACIONES TÉCNICAS: PROYECTO EL GENERAL LEGACY

## RESUMEN
Eres un experto en Front End y desarrollo web
Vamos a crear una web para "El General" un artista de los años 90 que fue pionero en el ritmo del reggae latino. Debe funcionar responsive para pantallas hoorizontales y verticales, con un impacto visual atractivo y profesional.

## 1. Identidad Visual y Estilo
* **Fondo (Capa 8)**: `#0C0C0C` (Negro sólido)
* **Texto Principal**: `#E5E5E5` (Blanco Principal)
* **Logo**: `#FFFFFF` (Blanco Llamativo)
* **Acentos (Iconos/Textos)**: `#CEAC71` (Crema Secundario)
* **Auxiliares**: `#333333` (Gris Opaco)
* **Tipografías**:
    * Principal: `Google Sans Regular`
    * Énfasis/Cursiva: `Ephesis`
    * Títulos/Impacto: `Impact` (o sans-serif extra bold)
    * Google Fonts y Ephesis: `<link href="https://fonts.googleapis.com/css2?family=Ephesis&family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap" rel="stylesheet">`
    * Impact: Instalar fuente en el proyecto `impact.ttf`

## 2. Header y Navegación
### Comportamiento Responsivo
* **Horizontal (Desktop)**:
    * **Izquierda**: Menú hamburguesa (Blanco) + Texto "Sitio Web Oficial | Edgardo Franco" (Nombre en fuente Ephesis).
    * **Centro**: Logo Principal.
    * **Derecha**: Botonera de redes (`youtube.svg`, `instagram.svg`, `tiktok.svg`, `spotify.svg`, `apple.svg`). Cada icono con fondo circular y degradado inclinado de `#121212` a `#1A1A1A`.
    * **Extremo Derecho**: Botón "Suscríbete" con borde color Crema.
* **Vertical (Mobile)**:
    * Hamburguesa (izq), Logo (centro), Suscríbete (der).
    * La botonera social y el texto oficial se ocultan y aparecen dentro del menú **Drawer** lateral.

## 3. Sección Home: Arquitectura de Capas (Z-Index)
La sección ocupa `100vw` y `100vh` (restando el alto del header).

| Capa | Elemento | Estado / Animación |
| :--- | :--- | :--- |
| **Capa 0** | Video Fullscreen | Activa solo al presionar Play. Recibe la card frontal con efecto de transición. |
| **Capa 1** | Textos "NUESTRA MÚSICA" | Superpuestos a las cards. Deben tener `pointer-events: none` para no bloquear clics a las cards, excepto en áreas de interacción. |
| **Capa 2** | Card Frontal | Centrada, 0° inclinación. Contiene botón Play con transparencia. |
| **Capa 3** | Card Trasera 1 | +20px (Derecha/Arriba), Inclinación 350°. |
| **Capa 4** | Card Trasera 2 | -20px (Izquierda/Arriba), Inclinación 10°. |
| **Capa 5** | Card Trasera 3 | +20px (Derecha/Abajo), Inclinación 10°. |
| **Capa 6** | Card Trasera 4 | -20px (Izquierda/Abajo), Inclinación 350°. |
| **Capa 7** | Card Trasera 5 | +20px (Arriba), 0° inclinación. |
| **Capa 8** | Fondo | `#0C0C0C`. |

## 4. Lógica de Animaciones y Carrusel
* **Ciclo Automático**: Cada 4 segundos la card de la Capa 2 pasa a la Capa 7, y las demás avanzan una posición.
* **Interacción Play**:
    * Al hacer clic, la card pasa a Capa 0. Se detiene el temporizador.
    * **Efecto de Rebote**: En Horizontal, los textos se abren lateralmente; en Vertical, se mueven arriba/abajo para dar paso al video.
    * Al hacer scroll o clic fuera, la card vuelve a la Capa 2 y el temporizador se reinicia.
* **Navegación Manual**: Flechas `izquierda.svg` y `derecha.svg` fuerzan el cambio de posición de las capas.

## 5. Secuencia de Carga (Initial Animation)
1.  **Entrada de Texto**: "NUESTRA MÚSICA" y "Legado Latino" aparecen en posición inicial centrada. Aparece el footer con `huella.svg`.
2.  **Entrada de Cards**: Las 6 cards vuelan desde los bordes de la pantalla (posiciones aleatorias) hacia el centro con `opacity: 0` a `1` y escalado de pequeño a tamaño final.
3.  **Desplazamiento Final**: Al llegar las cards, los textos se desplazan a sus posiciones finales según la orientación (Horizontal: lateral / Vertical: arriba-abajo).
4.  **UI Final**: Aparecen las flechas de navegación laterales.

## 6. Referencias Visuales
* Estructura Inicial: `01-horizontal.jpg` / `01-vertical.jpg`
* Proceso de Carga: `02-horizontal.jpg` y `03-horizontal.jpg`
* Estado Final: `04-horizontal.jpg` / `04-vertical.jpg`
* Header: `header-horizontal.jpg` / `header-vertical.jpg`
* Logo: `Logo.svg`
* SVGS: `huella.svg`, `youtube.svg`, `instagram.svg`, `tiktok.svg`, `spotify.svg`, `apple.svg`, `izquierda.svg`, `derecha.svg`
---
**Directiva para la IA**: Genera el código CSS utilizando variables para los colores mencionados y usa transformaciones 3D (`translate3d` y `rotate`) para el sistema de capas para asegurar fluidez. Implementa la lógica de carrusel en JavaScript gestionando una matriz de clases que representen las Capas 2 a 7.