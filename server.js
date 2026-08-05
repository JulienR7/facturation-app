const express = require('express');
const { Pool } = require('pg');
const puppeteer = require('puppeteer');
const ejs = require('ejs');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Client de connexion PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Initialisation de la base de données
async function initDB() {
  const queryText = `
    CREATE TABLE IF NOT EXISTS factures (
      id SERIAL PRIMARY KEY,
      num_facture VARCHAR(50) UNIQUE NOT NULL,
      date_emission DATE NOT NULL,
      date_mission DATE NOT NULL,
      lieu VARCHAR(255) NOT NULL,
      intitule TEXT NOT NULL,
      montant HT NUMERIC(10, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log('✅ Base de données PostgreSQL initialisée avec succès.');
  } catch (err) {
    console.error('❌ Erreur lors de l\'initialisation de la DB:', err);
  }
}

// Attendre 3 secondes que le service Postgres soit prêt au démarrage
setTimeout(initDB, 3000);

// Fonction de génération PDF via Puppeteer
async function generatePDF(htmlContent, outputPath) {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  await page.pdf({
    path: outputPath,
    format: 'A4',
    margin: { top: '15mm', right: '12mm', bottom: '15mm', left: '12mm' },
    printBackground: true
  });
  await browser.close();
}

// Route GET : Affiche le formulaire
app.get('/', (req, res) => {
  res.render('index');
});

// Route POST : Traitement, incrémentation SQL & génération PDF
app.post('/generate', async (req, res) => {
  try {
    const { date_mission, lieu, intitule, montant } = req.body;
    const dateEmission = new Date().toISOString().split('T')[0];

    // 1. Insertion dans PostgreSQL et récupération du dernier ID auto-incrémenté
    const insertQuery = `
      INSERT INTO factures (num_facture, date_emission, date_mission, lieu, intitule, montant)
      VALUES (
        CONCAT('FACT-2026-08-', LPAD(CAST(COALESCE((SELECT MAX(id) FROM factures), 0) + 1 AS VARCHAR), 3, '0')),
        $1, $2, $3, $4, $5
      )
      RETURNING *;
    `;
    const result = await pool.query(insertQuery, [dateEmission, date_mission, lieu, intitule, montant]);
    const nouvelleFacture = result.rows[0];

    // 2. Rendu HTML avec le template EJS
    const html = await ejs.renderFile(path.join(__dirname, 'views', 'template.ejs'), {
      numFacture: nouvelleFacture.num_facture,
      date_emission: nouvelleFacture.date_emission,
      date_mission: nouvelleFacture.date_mission,
      lieu: nouvelleFacture.lieu,
      intitule: nouvelleFacture.intitule,
      montant: nouvelleFacture.montant
    });

    // 3. Génération du fichier PDF
    const pdfFileName = `${nouvelleFacture.num_facture}.pdf`;
    const pdfPath = path.join(__dirname, 'output', pdfFileName);
    await generatePDF(html, pdfPath);

    // 4. Téléchargement direct du PDF
    res.download(pdfPath);

  } catch (error) {
    console.error('Erreur de génération:', error);
    res.status(500).send('Erreur lors de la génération de la facture.');
  }
});

app.listen(3000, () => {
  console.log('🚀 Serveur web lancé sur http://localhost:3000');
});