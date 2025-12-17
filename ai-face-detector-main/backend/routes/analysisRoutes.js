const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Face shape analysis data
const faceShapes = [
  'oval',
  'round',
  'square',
  'heart',
  'diamond',
  'oblong'
];

// Recommendations based on face shape
const recommendations = {
  oval: {
    description: 'The oval face is considered the ideal shape because of its balanced proportions.',
    glasses: ['aviator', 'rectangular', 'wayfarer', 'square'],
    hairStyles: ['virtually any hairstyle', 'long layers', 'medium-length cuts', 'pixie cuts'],
    clothingColors: ['most colors', 'jewel tones', 'pastels', 'neutrals']
  },
  round: {
    description: 'Round face shapes have curved lines with the width and length in similar proportions and no sharp angles.',
    glasses: ['rectangular', 'square', 'wayfarers', 'angular frames'],
    hairStyles: ['asymmetrical cuts', 'long layers with side-swept bangs', 'choppy pixie cuts', 'voluminous styles'],
    clothingColors: ['darker shades', 'vertical patterns', 'deep colors', 'monochromatic looks']
  },
  square: {
    description: 'Square faces have a strong jaw and a broad forehead, with the width and length in similar proportions.',
    glasses: ['round', 'oval', 'rimless frames', 'cat eye shapes'],
    hairStyles: ['layered cuts', 'waves or curls', 'soft wispy bangs', 'side-parted styles'],
    clothingColors: ['soft colors', 'rounded patterns', 'ruffled details', 'flowing fabrics']
  },
  heart: {
    description: 'Heart-shaped faces have a wider forehead and cheekbones with a narrow jawline and chin.',
    glasses: ['bottom-heavy frames', 'rimless styles', 'light-colored frames', 'oval shapes'],
    hairStyles: ['side-parted bangs', 'chin-length bobs', 'medium-length styles', 'layered cuts'],
    clothingColors: ['darker colors on top', 'statement necklaces', 'detailed or structured collars', 'balance-creating pieces']
  },
  diamond: {
    description: 'Diamond faces have narrow foreheads and jawlines with cheekbones at the widest point.',
    glasses: ['cat eye', 'oval frames', 'rimless glasses', 'frames with detailing on top'],
    hairStyles: ['chin-length or longer styles', 'side-swept bangs', 'layers that add width', 'styles with volume at jawline'],
    clothingColors: ['balanced patterns', 'boat necks', 'strapless tops', 'statement earrings']
  },
  oblong: {
    description: 'Oblong faces are longer than they are wide with a long straight cheek line.',
    glasses: ['round', 'square', 'oversized frames', 'decorative temples'],
    hairStyles: ['bangs', 'layered cuts', 'styles with volume at the sides', 'shorter cuts'],
    clothingColors: ['horizontal patterns', 'crew necks', 'choker necklaces', 'turtlenecks']
  }
};

// Route for face analysis
router.post('/', (req, res) => {
  try {
    const { imagePath } = req.body;
    
    if (!imagePath) {
      return res.status(400).json({
        success: false,
        message: 'No image path provided'
      });
    }
    
    // Check if the file exists
    const fullPath = path.join(__dirname, '..', imagePath.replace(/^\/+/, ''));
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({
        success: false,
        message: 'Image file not found'
      });
    }
    
    // This would be where your TensorFlow.js face detection code would run on the server side
    // For now, we'll return a random face shape as a placeholder
    const randomFaceShape = faceShapes[Math.floor(Math.random() * faceShapes.length)];
    const faceRecommendations = recommendations[randomFaceShape];
    
    res.status(200).json({
      success: true,
      analysis: {
        faceShape: randomFaceShape,
        description: faceRecommendations.description,
        recommendations: {
          glasses: faceRecommendations.glasses,
          hairStyles: faceRecommendations.hairStyles,
          clothingColors: faceRecommendations.clothingColors
        }
      }
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error during analysis'
    });
  }
});

// Route to get all possible face shapes and their recommendations
router.get('/references', (req, res) => {
  try {
    res.status(200).json({
      success: true,
      faceShapes: faceShapes,
      recommendations: recommendations
    });
  } catch (error) {
    console.error('Error fetching reference data:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching reference data'
    });
  }
});

module.exports = router;