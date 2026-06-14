const express = require('express');
const multer = require('multer');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// ── Temp directory ──
const tempDir = path.join(__dirname, '../temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// ── Multer config ──
const storage = multer.diskStorage({
  destination: tempDir,
  filename: (req, file, cb) => {
    cb(null, `scan_${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// ── Cleanup helper ──
const cleanupFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try { fs.unlinkSync(filePath); } catch (_) {}
  }
};

// ── POST /api/scan ──
router.post('/', upload.single('image'), (req, res) => {

  let tempFilePath = req.file?.path || '';

  try {

    if (!req.body.foodName && !req.file) {
      return res.status(400).json({
        success: false,
        error: 'Provide food name or food image'
      });
    }

    // Parse userProfile safely — must be object for Python's profile.get()
    let userProfile = {};
    if (req.body.userProfile) {
      try {
        const parsed = typeof req.body.userProfile === 'string'
          ? JSON.parse(req.body.userProfile)
          : req.body.userProfile;
        // Accept object or array-wrapped object
        userProfile = Array.isArray(parsed) ? (parsed[0] || {}) : parsed;
      } catch (_) {
        userProfile = {};
      }
    }

    const payload = {
      foodName:    req.body.foodName || '',
      imagePath:   tempFilePath,
      userProfile: userProfile
    };

    // ── Spawn Python ──
    const python = spawn('python', [
      path.join(__dirname, '../ocr/predict.py')
    ]);

    let resultData = '';
    let errorData  = '';

    python.stdout.on('data', (data) => { resultData += data.toString(); });
    python.stderr.on('data', (data) => { errorData  += data.toString(); });

    // Send payload via stdin
    python.stdin.write(JSON.stringify(payload));
    python.stdin.end();

    python.on('close', (code) => {

      // Always clean up temp file here — after Python is fully done
      cleanupFile(tempFilePath);

      if (code !== 0) {
        console.error('[Python stderr]', errorData);
        return res.status(500).json({
          success: false,
          error: errorData || 'Python process failed'
        });
      }

      // stderr may have torch/PIL warnings even on success — only fail on exit code
      if (errorData) {
        console.warn('[Python warning]', errorData);
      }

      try {
        const result = JSON.parse(resultData);
        return res.json({ success: true, data: result });
      } catch (_) {
        return res.status(500).json({
          success: false,
          error: `Invalid JSON from Python: ${resultData.slice(0, 200)}`
        });
      }

    });

    python.on('error', (err) => {
      cleanupFile(tempFilePath);
      console.error('[Spawn error]', err);
      return res.status(500).json({
        success: false,
        error: `Failed to start Python: ${err.message}`
      });
    });

  } catch (err) {
    cleanupFile(tempFilePath);
    console.error('[Server error]', err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }

});

module.exports = router;