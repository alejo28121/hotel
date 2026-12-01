// Run createCasaBrumaPresentation once from script.google.com.
function createCasaBrumaPresentation() {
  const deck = SlidesApp.create('Casa Bruma · Reservas de habitaciones');
  const data = [
  [
    "Casa Bruma",
    "Reservas de habitaciones",
    "Dos noches en la habitación Jardín, desde la cotización hasta Recepción.",
    "Abrir preguntando qué tendría que revisar el hotel antes de confirmar dos noches. Retomar las respuestas cuando aparezcan las decisiones de disponibilidad y precio."
  ],
  [
    "El problema aparece al confirmar",
    "Dos personas pueden pedir la última habitación al mismo tiempo.",
    "El catálogo muestra el tipo de habitación. Para confirmar hay que encontrar una unidad libre durante toda la estancia.",
    "Usar las habitaciones 101 y 102 como ejemplo. Explicar por qué ver Jardín en el catálogo todavía deja abierta la pregunta de si hay cupo para esas fechas."
  ],
  [
    "Qué quisimos resolver",
    "Que el huésped pueda reservar y que Recepción encuentre el mismo registro.",
    "Consultar por capacidad y fechas de estancia.\\nCalcular el total según el plan elegido.\\nGuardar la reserva y devolver una referencia.",
    "Explicar por qué elegimos este dominio para POO. Dos tarifas comparten el cálculo de noches y precio, pero cada una aplica una regla distinta."
  ],
  [
    "Dos vistas de la misma reserva",
    "Huésped",
    "Recepción",
    "Huésped: abrir la galería, escoger fechas y tarifa y enviar los datos de contacto. Recepción: entrar como administrador y buscar la referencia. Ceder la palabra a quien explicará el backend."
  ],
  [
    "Qué ocurre al pulsar «Reservar»",
    "React → Spring Boot → PostgreSQL",
    "ReservationController recibe la solicitud.\\nReservationService comprueba fechas, cupo y tarifa.\\nReservationRepository consulta y guarda mediante JDBC.",
    "React y Vite sirven la interfaz. Java y Spring Boot exponen la API. PostgreSQL está alojado en Supabase. Explicar qué cambiaría en el repositorio si se modifica una consulta SQL y por qué el formulario puede seguir igual."
  ],
  [
    "La misma habitación, dos precios",
    "760.000 COP",
    "684.000 COP",
    "Demostrar la cuenta: dos noches a 380.000 COP dan 760.000. El plan no reembolsable cobra el 90 %, es decir, 684.000 COP. Explicar que el backend vuelve a calcularlo antes de guardar."
  ],
  [
    "Dónde se ve la POO",
    "PricingPolicy",
    "RoomRate implementa calculateTotal y delega la regla de tarifa en applyRatePlan.\\nFlexibleRate conserva el subtotal.\\nNonRefundableRate aplica el descuento.",
    "Señalar interfaz, clase abstracta, herencia y sobrescritura. En ejecución ReservationService usa una variable PricingPolicy y la selección del plan decide la implementación. Señalar el repositorio privado del servicio como ejemplo de encapsulamiento."
  ],
  [
    "Demostración en vivo",
    "De Jardín a Recepción",
    "1. Elegir dos noches futuras con cupo.\\n2. Cambiar de tarifa y comparar el total.\\n3. Reservar con datos de prueba y copiar la referencia.\\n4. Abrir Recepción y buscar esa referencia.",
    "Preparar fechas con cupo y una sesión administrativa en otra ventana. Una persona actúa como huésped y otra como recepcionista. Mostrar habitación asignada, fechas y total para cerrar la demostración."
  ],
  [
    "Qué aprendimos al probarlo",
    "Reintentar una reserva debe conservar su referencia.",
    "La clave de idempotencia identifica un envío repetido. La disponibilidad se comprueba al guardar. Las políticas de tarifa permiten cambiar el cálculo en un solo lugar.",
    "Cerrar recuperando la pregunta inicial. Si la última habitación ya se ocupó, la aplicación informa del conflicto. Si se repite el mismo envío ya guardado, recupera su referencia. Repartir apertura, diseño, tarifas y demostración entre los integrantes disponibles."
  ]
];
  const images = {
    0: 'hero-hotel',
    1: 'room-jardin',
    2: 'lounge',
    8: 'terrace'
  };
  const width = deck.getPageWidth();
  const height = deck.getPageHeight();
  function write(slide, value, x, y, w, h, size, color, font) {
    const box = slide.insertTextBox(value.replace(/\\n/g, '\n'), x*width, y*height, w*width, h*height);
    box.getText().getTextStyle().setFontFamily(font).setFontSize(size).setForegroundColor(color);
  }
  data.forEach(function (row, index) {
    const slide = index === 0 ? deck.getSlides()[0] : deck.appendSlide(SlidesApp.PredefinedLayout.BLANK);
    if (index === 0) slide.getPageElements().forEach(element => element.remove());
    const dark = [0,5,8].includes(index);
    const ink = dark ? '#FFF8ED' : '#26382E';
    const accent = dark ? '#D1DBC0' : '#50644D';
    slide.getBackground().setSolidFill(dark ? '#24382E' : '#F7F3EA');
    const hasPhoto = Object.hasOwnProperty.call(images,index);
    let photoAdded = false;
    if (hasPhoto) {
      try {
        const source = 'https://raw.githubusercontent.com/alejo28121/hotel/main/Frontend/public/images/' + images[index] + '-sm.webp';
        const response = UrlFetchApp.fetch(source, {muteHttpExceptions:true});
        if (response.getResponseCode() === 200) {
          const photo = slide.insertImage(response.getBlob().getAs('image/png'));
          const frameWidth = width * 0.34;
          const scale = Math.min(frameWidth / photo.getWidth(),height * 0.74 / photo.getHeight());
          const w = photo.getWidth()*scale, h = photo.getHeight()*scale;
          photo.setWidth(w).setHeight(h).setLeft(width*0.635+(frameWidth-w)/2).setTop((height-h)/2);
          photoAdded = true;
        }
      } catch (error) { console.log('Optional image unavailable: ' + images[index]); }
    }
    const span = photoAdded ? 0.55 : 0.88;
    write(slide,'CASA BRUMA     /     PROGRAMACIÓN ORIENTADA A OBJETOS',.055,.045,.9,.07,10,accent,'Arial');
    write(slide,row[0],.055,.15,span,.22,index===0?43:30,ink,'Georgia');
    if (index === 3 || index === 5) {
      write(slide,row[1],.055,.43,.42,.18,31,ink,'Georgia');
      write(slide,row[2],.525,.43,.43,.18,31,ink,'Georgia');
      write(slide,index===5?'Flexible · dos noches a 380.000 COP':'Elige la habitación, compara tarifas y recibe una referencia.',.055,.64,.41,.23,17,accent,'Arial');
      write(slide,index===5?'No reembolsable · 10 % de descuento':'Consulta el huésped, la habitación asignada y el total.',.525,.64,.42,.23,17,accent,'Arial');
    } else {
      write(slide,row[1],.055,.39,span,.22,photoAdded?21:24,ink,'Georgia');
      write(slide,row[2],.055,.625,span,.34,photoAdded?14:17,accent,'Arial');
    }
    slide.getNotesPage().getSpeakerNotesShape().getText().setText(row[3]);
  });
  const url = deck.getUrl();
  deck.saveAndClose();
  console.log(url);
  return url;
}
