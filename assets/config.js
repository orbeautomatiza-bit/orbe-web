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

  // Píxel de Meta (Administrador de eventos > Orígenes de datos). Solo el número.
  // Vacío ('') = la página no mide nada. Mide: visitas, prueba pedida (Lead),
  // planilla de montaje enviada (CompleteRegistration), clic a WhatsApp (Contact)
  // y los demás formularios de clientes (evento propio "FormularioCliente").
  pixelMeta: '1009574105125883',

  webhooks: {
    // Recibe TODOS los formularios (planilla de prueba, cotizaciones, pagos, cambios, etc.).
    // Cada envío trae el campo "tipo" para saber qué formulario es.
    formularios: 'https://n8n.13.140.200.54.sslip.io/webhook/orbe-formularios',

    // Devuelve el enlace de Zernio para que el cliente conecte su Instagram o Facebook.
    // Recibe: ?plataforma=instagram|facebook&negocio=...&whatsapp=...
    // Debe responder JSON: { "url": "https://..." }
    conectar: 'https://n8n.13.140.200.54.sslip.io/webhook/orbe-conectar',

    // Consulta el estado de la suscripción de un cliente (Mi cuenta).
    // Apps Script "Orbe - Mi cuenta (web)", lee la pestaña "Mi cuenta" del Tablero de clientes Orbe.
    // Recibe: ?whatsapp=...&negocio=...  (deben coincidir los dos)
    // Responde JSON: { "ok":true, "negocio":"", "plan":"", "estado":"", "proximo_cobro":"", "monto":"", "cambios_usados":"", "cambios_incluidos":"" }
    estado: 'https://script.google.com/macros/s/AKfycbxvk7i-K7Ua3es5ykQlGKoD8akrGLSjC-1ZFRP4eGyRJ8AKxe3PHG1LlaPBLYyM0Ca6/exec'
  }
};
