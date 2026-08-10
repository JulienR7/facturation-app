// config/db.js
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function initDB() {
  const queryText = `
    CREATE TABLE IF NOT EXISTS factures (
      id SERIAL PRIMARY KEY,
      num_facture VARCHAR(50) UNIQUE NOT NULL,
      date_emission DATE NOT NULL,
      date_mission DATE NOT NULL,
      lieu VARCHAR(255) NOT NULL,
      intitule TEXT NOT NULL,
      montant_ht NUMERIC(10, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log('✅ Base de données PostgreSQL initialisée.');
  } catch (err) {
    console.error('❌ Erreur initialisation DB:', err);
  }
}

// Sécurité pour attendre que Postgres soit prêt
setTimeout(initDB, 3000);

module.exports = pool;