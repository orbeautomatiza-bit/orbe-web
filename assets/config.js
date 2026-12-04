/*
  ORBE AUTOMATIZA · CONFIGURACIÓN DE LA PÁGINA
  Este es el único archivo que hace falta tocar para cambiar datos de contacto
  o conectar los formularios con n8n.

  Mientras los webhooks estén vacíos (''), todos los formularios funcionan igual:
  arman un mensaje ordenado y lo abren en el WhatsApp de Orbe.
  Cuando pegues aquí la URL de un webhook de n8n, ese formulario manda los datos
  (y los archivos) directo a n8n.
*/
window.ORBE = {
  whatsapp: '584220282348',          // sin +, sin espacios
  whatsappVisible: '+58 422 0282348',
  correo: 'hola@orbeautomatiza.com',
  instagram: 'orbe_automatiza',

  webhooks: {
    // Recibe TODOS los formularios (planilla de prueba, cotizaciones, pagos, cambios, etc.).
    // Cada envío trae el campo "tipo" para saber qué formulario es.
    formularios: 'https://n8n.13.140.200.54.sslip.io/webhook/orbe-formularios',

    // Devuelve el enlace de Zernio para que el cliente conecte su Instagram o Facebook.
    // Recibe: ?plataforma=instagram|facebook&negocio=...&whatsapp=...
    // Debe responder JSON: { "url": "https://..." }
    conectar: 'https://n8n.13.140.200.54.sslip.io/webhook/orbe-conectar',

    // Consulta el estado de la suscripción de un cliente.
    // Recibe: ?whatsapp=...
    // Debe responder JSON: { "negocio":"", "plan":"", "estado":"", "proximo_cobro":"", "monto":"", "cambios_usados":0, "cambios_incluidos":5 }
    estado: ''
  }
};
