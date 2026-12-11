/* IMÁGENES DEL CARRUSEL de cada proyecto (parte 1 de la página del proyecto).
   Sube los archivos a  assets/proyectos/<proyecto>/  y escribe aquí sus nombres, en el orden en que quieres verlos.
   Admite .webp .jpg .png (imagen) y .mp4 .webm (vídeo en bucle, sin sonido).
   Mientras la lista esté vacía se ven recuadros grises. Ejemplo:
     'maruja': ['1.webp', '2.webp', '3.jpg', 'video.mp4'],
*/
window.SLIDES = {
  'maruja': ['1.webp', '2.webp', '3.webp', '4.webp', '5.webp'],
  'borras': ['1.webp', '2.mp4', '3.webp', '4.webp', '5.webp', '6.webp'],
  'pica2': [],
  'bay': ['1.webp', '2.mp4', '3.webp', '4.mp4', '5.webp', '6.webp', '7.webp'],
  'atay': [],
  'chulapo': ['1.webp', '2.mp4', '3.mp4', '4.mp4', '5.mp4', '6.webp'],
  'voz-caballa': [{ iframe: 'https://vozcaballa.com/' }],   /* vista interactiva de la web (sin imágenes) */
  'bravas': [],
  'fragua': []
};

/* PORTADAS ANIMADAS de la home: vídeo .webm con transparencia en lugar de la imagen.
   (Safari no admite webm con transparencia: allí se ve la imagen estática .webp) */
window.COVERS = {
  /* ejemplo: 'chulapo': { horizontal: 'rectangulo-horizontal.webm', vertical: 'rectangulo-vertical.webm' } */
};
