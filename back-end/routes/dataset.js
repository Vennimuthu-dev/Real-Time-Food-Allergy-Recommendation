const express = require('express');
const router = express.Router();
const multer = require('multer');
const { 
  uploadDataset, 
  getFoods, 
  getAllFoods,
  getFood,
  updateAllergenScore, 
  deleteFood,
  getStats 
} = require('../controllers/datasetController');
const { verifyToken, isAdmin } = require('../middleware/adminAuth');

// Multer configuration - store file in memory
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (!file.originalname.endsWith('.csv')) {
      return cb(new Error('Only CSV files are allowed'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  }
});

// Public endpoint (optional - if you want stats visible to users)
router.get('/stats', getStats);

// Public endpoint to get all foods
router.get('/all', getAllFoods);

// Admin-protected endpoints
router.post('/upload', verifyToken, isAdmin, upload.single('file'), uploadDataset);
router.get('/foods', verifyToken, isAdmin, getFoods);
router.get('/foods/:id', verifyToken, isAdmin, getFood);
router.patch('/foods/:id/score', verifyToken, isAdmin, updateAllergenScore);
router.delete('/foods/:id', verifyToken, isAdmin, deleteFood);

// Error handling for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'FILE_TOO_LARGE') {
      return res.status(400).json({
        success: false,
        msg: 'File size exceeds 50MB limit'
      });
    }
    return res.status(400).json({
      success: false,
      msg: error.message
    });
  } else if (error) {
    return res.status(400).json({
      success: false,
      msg: error.message
    });
  }
  next();
});

module.exports = router;
