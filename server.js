// server.js
const express = require('express');
const invoiceRoutes = require('./src/routes/invoiceRoutes');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Routes principales
app.use('/', invoiceRoutes);

app.listen(3000, () => {
  console.log('🚀 Serveur web professionnel lancé sur http://localhost:3000');
});