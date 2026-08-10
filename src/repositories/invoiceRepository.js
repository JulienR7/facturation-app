// src/repositories/invoiceRepository.js

const pool = require('../../config/db');
const Invoice = require('../models/invoiceModel');

const InvoiceRepository = {
  /**
   * Insère une nouvelle facture en base de données
   */
  async create({ dateEmission, dateMission, lieu, intitule, montantHt }) {
    const insertQuery = `
      INSERT INTO factures (num_facture, date_emission, date_mission, lieu, intitule, montant_ht)
      VALUES (
        CONCAT('FACT-2026-08-', LPAD(CAST(COALESCE((SELECT MAX(id) FROM factures), 0) + 1 AS VARCHAR), 3, '0')),
        $1, $2, $3, $4, $5
      )
      RETURNING *;
    `;
    
    const result = await pool.query(insertQuery, [dateEmission, dateMission, lieu, intitule, montantHt]);
    
    // On mappe le résultat SQL brut vers notre classe entité Invoice
    return new Invoice(result.rows[0]);
  },

  /**
   * Récupère une facture par son ID
   */
  async findById(id) {
    const result = await pool.query('SELECT * FROM factures WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    
    return new Invoice(result.rows[0]);
  },

  /**
   * Récupère toutes les factures de la base de données
   */
  async findAll() {
    const result = await pool.query('SELECT * FROM factures ORDER BY created_at DESC');
    return result.rows.map(row => new Invoice(row));
  }
};

module.exports = InvoiceRepository;