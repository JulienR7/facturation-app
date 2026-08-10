// src/controllers/invoiceController.js
const invoiceRepository = require('../repositories/invoiceRepository')
const PDFService = require('../services/pdfService');

const InvoiceController = {
  async generate(req, res) {
    try {
      const { date_mission, lieu, intitule, montant_ht } = req.body;
      const dateEmission = new Date().toISOString().split('T')[0];

      // 1. Persistance DB
      const nouvelleFacture = await invoiceRepository.create({
        dateEmission,
        dateMission: date_mission,
        lieu,
        intitule,
        montantHt: montant_ht
      });

      // 2. Génération PDF
      const pdfPath = await PDFService.generateInvoicePDF(nouvelleFacture);

      // 3. Réponse
      res.download(pdfPath);
    } catch (error) {
      console.error('Erreur contrôleur génération:', error);
      res.status(500).send('Erreur lors de la génération de la facture.');
    }
  }
};

module.exports = InvoiceController;