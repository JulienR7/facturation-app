// src/services/pdfService.js
const puppeteer = require('puppeteer');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');

const PDFService = {
  async generateInvoicePDF(invoiceData) {
    const cssPath = path.join(__dirname, '../../public', 'css', 'facture.css'); 
    const cssContenu = fs.readFileSync(cssPath, 'utf8');

    const templatePath = path.join(__dirname, '../../templates', 'facture_template.ejs');
    const htmlContenu = await ejs.renderFile(templatePath, { 
      facture: invoiceData,
      cssContenu: cssContenu 
    });

    const browser = await puppeteer.launch({
      headless: "new", 
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const page = await browser.newPage();
    await page.setContent(htmlContenu, { waitUntil: 'load' });

    const pdfPath = path.join(__dirname, '../../output', `${invoiceData.numFacture}.pdf`);
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true, 
      margin: { top: '15mm', right: '12mm', bottom: '15mm', left: '12mm' }
    });

    await browser.close();
    return pdfPath;
  }
};

module.exports = PDFService;