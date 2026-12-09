/* ============================================================
   CONFIGURACIÓN DE LA PROMO — todo lo marcado VALIDAR
   se confirma con Queso Portales antes de publicar.
   ============================================================ */
window.PROMO = {
  // VALIDAR: número oficial de WhatsApp (formato internacional sin "+", ej. 5215512345678).
  // Vacío = el botón abre WhatsApp con el mensaje listo para que la persona elija el chat.
  whatsapp: '',
  // VALIDAR: cómo se muestra el número en la página (ej. '55 1234 5678'). Vacío = "Número por confirmar".
  whatsappDisplay: '',

  // VALIDAR: endpoint para guardar registros (nombre/email). Vacío = solo se guarda en el navegador.
  leadWebhook: '',

  mensaje: 'Hola Queso Portales 🧀 Soy {nombre}. Quiero participar en el sorteo de PS5. Te envío la foto de mi ticket de Sam\'s Club {club} con mi compra de $350 MXN o más.',

  // VALIDAR: fechas oficiales de la dinámica (ISO, hora centro de México).
  inicio: '2026-12-15T00:00:00-06:00',
  cierre: '2027-02-28T23:59:00-06:00', // cierre: último día de febrero
  // Anuncio de ganadores: 60 días después del cierre (según brief). VALIDAR.
  diasAnuncio: 60,

  // VALIDAR: URL de bases legales.
  bases: '#bases',

  // VALIDAR: lista oficial de clubes participantes. Hoy son ciudades de referencia,
  // sin sucursales confirmadas (no se inventan direcciones).
  tiendas: [
    { ciudad: 'Ciudad de México', estado: 'CDMX', lat: 19.4326, lng: -99.1332, nota: 'Sucursales participantes por confirmar' },
    { ciudad: 'Monterrey', estado: 'Nuevo León', lat: 25.6866, lng: -100.3161, nota: 'Sucursales participantes por confirmar' },
    { ciudad: 'Guadalajara', estado: 'Jalisco', lat: 20.6597, lng: -103.3496, nota: 'Sucursales participantes por confirmar' }
  ]
};
