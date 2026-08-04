const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Ensure the uploads directory exists.
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || '';
        const safe = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, safe);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB — generous for invoice PDFs
});

// Returns a publicly reachable URL for the stored file.
const handleUpload = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const base = `${req.protocol}://${req.get('host')}`;
    const url = `${base}/uploads/${req.file.filename}`;
    return res.status(201).json({ url, secure_url: url });
};

module.exports = { upload, handleUpload };
