# LUNE STUDIO — Boutique de T-shirts

Site vitrine et boutique en ligne minimaliste pour une marque de T-shirts. Le projet utilise React + Vite + TypeScript.

## Structure du projet

- `src/components/` : composants réutilisables (header, footer, cartes produits)
- `src/pages/` : pages d’accueil, boutique, fiche produit et commande
- `src/data/products.ts` : catalogue centralisé des produits
- `src/services/orders.ts` : validation et envoi des commandes
- `src/styles/global.css` : styles globaux du site
- `docs/GOOGLE_SHEETS_SETUP.md` : configuration Google Sheets et Apps Script
- `public/images/` : visuels de marque et produits (à remplacer par vos vraies photos)

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Configuration commande Google Sheets

1. Copier `.env.example` vers `.env`
2. Ajouter l’URL du Google Apps Script publiée en Web App
3. Démarrer le projet et tester une commande

```env
VITE_SHEETS_WEB_APP_URL="https://script.google.com/macros/s/xxxxx/exec"
```

## Remarques

- Le site est conçu sans paiement en ligne.
- Les commandes sont enregistrées automatiquement dans Google Sheets une fois l’URL configurée.
- Si la variable d’environnement n’est pas renseignée, le mode démo local permet de tester le workflow sans actionner Google Sheets.
- Les images actuelles sont des placeholders afin d’avoir un rendu fonctionnel; il faut remplacer par les vraies photos de produits.
