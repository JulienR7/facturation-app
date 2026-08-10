// src/models/invoiceModel.js

class Invoice {
  constructor({ id, num_facture, date_emission, date_mission, lieu, intitule, montant_ht, created_at }) {
    this.id = id;
    this.numFacture = num_facture;
    this.dateEmission = date_emission;
    this.dateMission = date_mission;
    this.lieu = lieu;
    this.intitule = intitule;
    this.montantHt = montant_ht ? Number(montant_ht) : 0;
    this.createdAt = created_at;
  }

  /**
   * Exemple de méthode métier : Formate le montant sous forme monétaire fr
   */
  getFormattedMontant() {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(this.montantHt);
  }
}

module.exports = Invoice;