const connection = require('../db/connection');

// Create a new invoice for a client.
const createInvoice = (req, res) => {
    const { clientId } = req.params;
    const { client_name, invoice_link, payable_amount, products } = req.body;
    const user_id = req.userId;
    if (!client_name || !invoice_link || !payable_amount || !products) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const productsJson = JSON.stringify(products);

    const insertQuery = `
    INSERT INTO invoice (client_name, invoice_link, payable_amount, products, client_id, user_id)
    VALUES (?, ?, ?, ?, ?, ?);
  `;

    connection.query(insertQuery, [client_name, invoice_link, payable_amount, productsJson, clientId, user_id], (err, results) => {
        if (err) {
            console.error('Error inserting invoice:', err.message);
            return res.status(500).json({ error: 'Database insertion failed' });
        }
        res.status(201).json({ message: 'Invoice created successfully', invoiceDetailsId: results.insertId });
    });
};

// Get all invoices for a specific client.
const getAllInvoices = (req, res) => {
    const { clientId } = req.params;
    const query = "SELECT invoice_id, client_name, invoice_link, payable_amount, products, date_of_invoice_generation FROM invoice WHERE client_id = ?;";
    connection.query(query, [clientId], (err, result) => {
        if (err) {
            console.error("Error fetching invoices:", err.message);
            return res.status(500).json({ error: "Internal server error while fetching invoices" });
        }
        res.status(200).json(result);
    });
};

// Get all invoices for the logged-in user.
const getAllInvoicess = (req, res) => {
    const user_id = req.userId;
    const query = `SELECT invoice_id, client_name, invoice_link, payable_amount, products, date_of_invoice_generation FROM invoice WHERE user_id = ?;`;
    connection.execute(query, [user_id], (err, result) => {
        if (err) {
            console.log("Error fetching user invoices:", err.message);
            return res.status(500).send({ error: "Internal server error..." });
        }
        res.status(200).send(result);
    });
};

// Delete an invoice by id (scoped to the logged-in user).
const deleteInvoice = (req, res) => {
    const { invoiceId } = req.params;
    const user_id = req.userId;
    const query = `DELETE FROM invoice WHERE invoice_id = ? AND user_id = ?;`;
    connection.execute(query, [invoiceId, user_id], (err, result) => {
        if (err) {
            console.log("Error in deleteInvoice:", err.message);
            return res.status(500).send({ error: "Internal server error..." });
        }
        if (result.affectedRows === 0) {
            return res.status(404).send({ error: "Invoice not found..." });
        }
        res.status(200).send({ message: "Invoice deleted successfully..." });
    });
};

module.exports = { createInvoice, getAllInvoices, getAllInvoicess, deleteInvoice };
