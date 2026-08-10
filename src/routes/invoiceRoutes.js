// src/routes/invoiceRoutes.js
const express = require('express');
const router = express.Router();
const InvoiceController = require('../controllers/invoiceController');

router.get('/', (req, res) => res.render('index'));
router.post('/generate', InvoiceController.generate);

module.exports = router;