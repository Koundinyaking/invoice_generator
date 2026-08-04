const connection = require('../db/connection');

const createClient = (req, res) => {
    const { first_name, last_name, company_name, email, country, address, postal, city, phone, gst_no, image_url } = req.body;
    const user_id = req.userId;
    if (!company_name || !email || !phone || !city || !postal || !address || !country || !last_name || !first_name) {
        return res.status(400).send({ error: "All the fields are required..." });
    }
    const query = `INSERT INTO client(first_name, last_name, company_name, email, country, address, postal, city, phone, gst_no, image_url, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    connection.execute(query, [first_name, last_name, company_name, email, country, address, postal, city, phone, gst_no || null, image_url || null, user_id], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).send({ error: "Client already registered." });
            }
            console.log("Error in createClient: ", err.message);
            return res.status(500).send({ error: "Internal Server error..." });
        }
        return res.status(201).send({ message: "Data saved.", client: result.insertId });
    });
};

const getClients = (req, res) => {
    const userId = req.userId;
    const query = `SELECT client_id, first_name, last_name, country, address, postal, city, company_name, email, phone, gst_no, image_url, date_of_created FROM client WHERE user_id = ?;`;
    connection.execute(query, [userId], (err, result) => {
        if (err) {
            console.log("Error in getClients: ", err.message);
            return res.status(500).send({ error: "Internal Server error.." });
        }
        res.status(200).send(result);
    });
};

const updateClient = (req, res) => {
    const { first_name, last_name, company_name, email, country, address, postal, city, phone, gst_no, image_url } = req.body;
    const user_id = req.userId;

    if (!company_name || !email || !phone || !city || !postal || !address || !country || !last_name || !first_name) {
        return res.status(400).send({ error: "All the fields are required..." });
    }

    const query = `
        UPDATE client
        SET
            first_name = ?,
            last_name = ?,
            company_name = ?,
            country = ?,
            address = ?,
            postal = ?,
            city = ?,
            phone = ?,
            gst_no = ?,
            image_url = ?
        WHERE
            email = ?
            AND user_id = ?;
    `;

    connection.execute(query, [first_name, last_name, company_name, country, address, postal, city, phone, gst_no || null, image_url || null, email, user_id], (err, result) => {
        if (err) {
            console.error("Error in updateClient: ", err.message);
            return res.status(500).send({ error: "Internal Server error..." });
        }
        if (result.affectedRows === 0) {
            return res.status(400).send({ error: "No record found with the provided email and user ID." });
        }
        return res.status(200).send({ message: "Data updated successfully." });
    });
};

const deleteClient = (req, res) => {
    const { clientId } = req.params;
    if (!clientId) {
        return res.status(400).send({ error: "Client id is required." });
    }
    const query = `DELETE FROM client WHERE client_id = ? ;`;
    connection.query(query, [clientId], (err, result) => {
        if (err) {
            console.log("Error in deleteClient: ", err.message);
            return res.status(500).send({ error: "Internal Server Error..." });
        }
        if (result.affectedRows === 0) {
            return res.status(404).send({ error: "Client details not found..." });
        }
        res.status(200).send({ message: "Client details deleted successfully..." });
    });
};

module.exports = { createClient, getClients, updateClient, deleteClient };
