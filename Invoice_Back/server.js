require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('./db/connection.js');
const invoiceTable = require('./model/invoiceModel.js');
const clientTable = require('./model/clientModel.js');
const userTable = require('./model/userModel.js');
const invoiceRouter = require('./route/invoiceRouter.js');
const clientRouter = require('./route/clientRouter.js');
const userRouter = require('./route/userRouter.js');
const uploadRouter = require('./route/uploadRouter.js');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' }));

// Serve locally uploaded files with permissive CORS so the frontend
// (and html2canvas during PDF export) can read the images.
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'uploads')));

app.use('/invoices', invoiceRouter);
app.use('/clients', clientRouter);
app.use('/users', userRouter);
app.use('/uploads', uploadRouter);

app.get('/', (req, res) => {
  return res.status(200).send('Welcome to invoice backend....');
});

const PORT = process.env.PORT || 5000;

// 1) Create the database if needed, 2) start the server, 3) ensure tables exist.
db.ensureDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      // Order matters: user -> client -> invoice (foreign keys).
      userTable();
      clientTable();
      invoiceTable();
    });
  })
  .catch((err) => {
    console.error('Could not initialise the database:', err.message);
    console.error('Is MySQL running and are the DB_* values in .env correct?');
    process.exit(1);
  });
