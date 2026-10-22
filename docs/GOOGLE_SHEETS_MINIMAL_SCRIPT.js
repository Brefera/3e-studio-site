function setCorsHeaders(output) {
  output.setMimeType(ContentService.MimeType.JSON);
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return output;
}

function doOptions() {
  return setCorsHeaders(ContentService.createTextOutput(''));
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Commandes');

    if (!sheet) {
      return setCorsHeaders(ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Feuille Commandes introuvable.'
      })));
    }

    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const required = ['customerName', 'phone', 'productName', 'size', 'city', 'neighborhood', 'address'];

    for (const key of required) {
      if (!data[key] || String(data[key]).trim() === '') {
        return setCorsHeaders(ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: `Champ manquant : ${key}`
        })));
      }
    }

    const now = new Date();
    const orderNumber = `CMD-${Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyyMMddHHmmss')}`;

    const row = [
      orderNumber,
      Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'),
      data.customerName || '',
      data.phone || '',
      data.productName || '',
      data.color || '',
      data.size || '',
      Number(data.quantity || 1),
      Number(data.priceUnit || 0),
      Number(data.totalAmount || 0),
      data.city || '',
      data.neighborhood || '',
      data.address || '',
      data.comment || '',
      data.status || 'Nouvelle commande'
    ];

    sheet.appendRow(row);

    return setCorsHeaders(ContentService.createTextOutput(JSON.stringify({
      success: true,
      orderNumber,
      message: 'Commande enregistrée avec succès.'
    })));

  } catch (error) {
    return setCorsHeaders(ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error && error.message ? error.message : 'Erreur inconnue.'
    })));
  }
}
