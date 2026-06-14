const Food = require('../models/Food');

// Upload CSV dataset
exports.uploadDataset = async (req, res) => {
  try {
    console.log('📤 Upload request received');
    console.log('📄 File info:', req.file ? `${req.file.originalname} (${req.file.size} bytes)` : 'No file');

    if (!req.file) {
      console.log('❌ No file in request');
      return res.status(400).json({
        success: false,
        msg: 'No file uploaded'
      });
    }

    // Parse CSV from buffer
    console.log('🔄 Parsing CSV...');
    const csvtojson = require('csvtojson');
    const fileBuffer = req.file.buffer.toString('utf-8');
    
    const jsonArray = await csvtojson().fromString(fileBuffer);
    console.log(`✅ CSV parsed: ${jsonArray.length} rows`);

    if (jsonArray.length === 0) {
      console.log('❌ CSV file is empty');
      return res.status(400).json({
        success: false,
        msg: 'CSV file is empty'
      });
    }

    // Transform and validate data
    console.log('🔄 Transforming records...');
    const transformedRecords = jsonArray.map(record => {
      // Convert matched_allergens string to array if it's a string
      let allergens = [];
      if (record.matched_allergens) {
        if (typeof record.matched_allergens === 'string') {
          allergens = record.matched_allergens
            .split(',')
            .map(item => item.trim())
            .filter(item => item.length > 0);
        } else if (Array.isArray(record.matched_allergens)) {
          allergens = record.matched_allergens;
        }
      }

      // Convert allergen_score to number
      let score = 0;
      if (record.allergen_score) {
        const parsedScore = parseFloat(record.allergen_score);
        score = isNaN(parsedScore) ? 0 : Math.min(Math.max(parsedScore, 0), 100);
      }

      return {
        name: record.name || 'Unknown',
        image_url: record.image_url || null,
        description: record.description || null,
        cuisine: record.cuisine || null,
        course: record.course || null,
        diet: record.diet || null,
        prep_time: record.prep_time || null,
        ingredients: record.ingredients || null,
        instructions: record.instructions || null,
        allergen_score: score,
        matched_allergens: allergens,
        safe_alternatives: record.safe_alternatives 
          ? (typeof record.safe_alternatives === 'string' 
              ? record.safe_alternatives.split(',').map(item => item.trim()).filter(item => item.length > 0)
              : record.safe_alternatives)
          : []
      };
    });
    console.log(`✅ Records transformed: ${transformedRecords.length}`);

    // Bulk upsert - update if name exists, insert if not
    console.log('💾 Writing to database...');
    const bulkOps = transformedRecords.map(record => ({
      updateOne: {
        filter: { name: record.name },
        update: { $set: record },
        upsert: true
      }
    }));

    const result = await Food.bulkWrite(bulkOps);
    console.log(`✅ Database write complete:`, result);

    res.json({
      success: true,
      msg: 'Dataset uploaded successfully',
      imported: jsonArray.length,
      upserted: result.upsertedCount,
      modified: result.modifiedCount,
      inserted: result.insertedCount
    });
    console.log('✅ Response sent successfully');
  } catch (error) {
    console.error('❌ Upload error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      msg: 'Error uploading dataset',
      error: error.message
    });
  }
};

// Get paginated foods
exports.getFoods = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Food.countDocuments();
    const foods = await Food.find()
      .select('_id name allergen_score matched_allergens')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 });

    res.json({
      success: true,
      foods,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get foods error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error fetching foods',
      error: error.message
    });
  }
};

// Get all foods (no pagination - for dropdown/select)
exports.getAllFoods = async (req, res) => {
  try {
    const foods = await Food.find()
      .select('_id name allergen_score')
      .sort({ name: 1 });

    res.json({
      success: true,
      foods
    });
  } catch (error) {
    console.error('Get all foods error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error fetching foods',
      error: error.message
    });
  }
};

// Get single food
exports.getFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        msg: 'Food not found'
      });
    }

    res.json({
      success: true,
      food
    });
  } catch (error) {
    console.error('Get food error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error fetching food',
      error: error.message
    });
  }
};

// Update allergen score
exports.updateAllergenScore = async (req, res) => {
  try {
    const { allergen_score, matched_allergens } = req.body;

    // Validate allergen_score
    if (allergen_score === undefined || allergen_score === null) {
      return res.status(400).json({
        success: false,
        msg: 'Allergen score is required'
      });
    }

    const score = parseFloat(allergen_score);
    if (isNaN(score) || score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        msg: 'Allergen score must be between 0 and 100'
      });
    }

    const updateData = { allergen_score: score };

    // If matched_allergens is provided, update it as well
    if (matched_allergens !== undefined) {
      if (typeof matched_allergens === 'string') {
        updateData.matched_allergens = matched_allergens
          .split(',')
          .map(item => item.trim())
          .filter(item => item.length > 0);
      } else if (Array.isArray(matched_allergens)) {
        updateData.matched_allergens = matched_allergens;
      }
    }

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        msg: 'Food not found'
      });
    }

    res.json({
      success: true,
      msg: 'Allergen score updated successfully',
      food
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error updating allergen score',
      error: error.message
    });
  }
};

// Delete food
exports.deleteFood = async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        msg: 'Food not found'
      });
    }

    res.json({
      success: true,
      msg: 'Food deleted successfully'
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error deleting food',
      error: error.message
    });
  }
};

// Get dataset statistics
exports.getStats = async (req, res) => {
  try {
    const total = await Food.countDocuments();
    const withAllergens = await Food.countDocuments({ allergen_score: { $gt: 0 } });
    const avgAllergenScore = await Food.aggregate([
      {
        $group: {
          _id: null,
          avg: { $avg: '$allergen_score' }
        }
      }
    ]);

    const lastUpdated = await Food.findOne()
      .sort({ updatedAt: -1 })
      .select('updatedAt');

    res.json({
      success: true,
      stats: {
        totalFoods: total,
        foodsWithAllergens: withAllergens,
        averageAllergenScore: avgAllergenScore[0]?.avg || 0,
        lastUpdated: lastUpdated?.updatedAt || null
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      msg: 'Error fetching statistics',
      error: error.message
    });
  }
};
