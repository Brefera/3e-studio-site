# Configuration Google Sheets pour les commandes

Ce projet est construit pour enregister les commandes dans un Google Sheets via un Apps Script publié comme Web App. Aucune clé privée ni secret n’est stocké dans le code frontend.

## 1. Créer le document Google Sheets

1. Ouvrez Google Sheets.
2. Créez une feuille nommée `Commandes`.
3. Ajoutez les colonnes suivantes dans la ligne 1 :

- Numéro de commande
- Date et heure de la commande
- Nom complet du client
- Numéro de téléphone
- Modèle de T-shirt
- Couleur
- Taille
- Quantité
- Prix unitaire
- Montant total estimé
- Ville ou commune
- Quartier
- Adresse ou indications de livraison
- Commentaire
- Statut de la commande

## 2. Ajouter le script Apps Script

1. Dans le fichier Sheets, ouvrez `Extensions > Apps Script`.
2. Remplacez le contenu par le script suivant :

```javascript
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

    const data = JSON.parse(e.postData.contents || '{}');

    const requiredFields = [
      'customerName',
      'phone',
      'productName',
      'size',
      'city',
      'neighborhood',
      'address'
    ];

    for (const field of requiredFields) {
      if (!data[field] || String(data[field]).trim() === '') {
        return setCorsHeaders(ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: `Champ manquant : ${field}`
        })));
      }
    }

    const now = new Date();
    const orderNumber = `CMD-${Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyyMMddHHmmss')}`;

    const row = [
      orderNumber,
      Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'),
      data.customerName,
      data.phone,
      data.productName,
      data.color || '',
      data.size,
      Number(data.quantity || 1),
      Number(data.priceUnit || 0),
      Number(data.totalAmount || 0),
      data.city,
      data.neighborhood,
      data.address,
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
```

## 3. Publier le script comme Web App

1. Dans Apps Script, cliquez sur `Déployer > Nouvelle version`.
2. Sélectionnez `Type de déploiement : Web app`.
3. Définissez :
   - Exécuter comme : Moi
   - Qui a accès : Tout le monde
4. Cochez bien `Tout le monde` ; sans cela, le navigateur bloque les requêtes depuis localhost avec une erreur CORS.
5. Validez les autorisations demandées.
6. Copiez l’URL du script et ajoutez-la dans le fichier `.env` :

```env
VITE_SHEETS_WEB_APP_URL="https://script.google.com/macros/s/xxxxx/exec"
```

## 4. Tester l’intégration

1. Copiez `.env.example` en `.env`.
2. Ajoutez l’URL du Web App.
3. Démarrez le projet :

```bash
npm install
npm run dev
```
4. Ouvrez le site et passez une commande de test.
5. Vérifiez que la ligne apparaît bien dans le Google Sheets.

## 5. Points de sécurité

- Le code frontend ne reçoit aucune clé privée ni secret.
- L’accès est limité au Web App Apps Script publié.
- Les données sont validées côté serveur dans Apps Script.
- La requête ne contient aucun paiement ni donnée bancaire.

## 6. Mode démo

Si la variable `VITE_SHEETS_WEB_APP_URL` n’est pas renseignée, le formulaire enregistre la commande localement en mémoire de navigateur en mode démonstration. Cela permet de tester l’interface sans configurer Google Sheets, mais ce mode ne remplace pas l’intégration réelle.
