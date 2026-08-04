const express = require('express');
const middleware = require('../middleware/protectedRouter.js');
const { upload, handleUpload } = require('../controller/uploadController.js');

const router = express.Router();

// Accepts a single file under the field name "file".
// Wrap multer so its errors (e.g. file too large) return clean JSON
// instead of leaving the request hanging.
router.post('/', middleware, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    return handleUpload(req, res);
  });
});

module.exports = router;
