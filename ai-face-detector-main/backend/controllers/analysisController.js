const path = require('path');
const fs = require('fs');

// Face shape definitions with characteristics
const faceShapes = {
  oval: {
    description: 'The oval face is considered the ideal shape because of its balanced proportions. The forehead is slightly wider than the chin, and the face length is about one and a half times the width.',
    characteristics: 'Balanced proportions with a slightly curved jawline and forehead',
    glasses: ['aviator', 'rectangular', 'wayfarer', 'square'],
    hairStyles: ['virtually any hairstyle', 'long layers', 'medium-length cuts', 'pixie cuts'],
    clothingColors: ['most colors', 'jewel tones', 'pastels', 'neutrals']
  },
  round: {
    description: 'Round face shapes have curved lines with the width and length in similar proportions and no sharp angles. Cheeks are typically the widest part of the face.',
    characteristics: 'Full cheeks with a rounded chin and hairline',
    glasses: ['rectangular', 'square', 'wayfarers', 'angular frames'],
    hairStyles: ['asymmetrical cuts', 'long layers with side-swept bangs', 'choppy pixie cuts', 'voluminous styles'],
    clothingColors: ['darker shades', 'vertical patterns', 'deep colors', 'monochromatic looks']
  },
  square: {
    description: 'Square faces have a strong jaw and a broad forehead, with the width and length in similar proportions. The jawline is defined and angular.',
    characteristics: 'Strong, angular jawline with a straight hairline',
    glasses: ['round', 'oval', 'rimless frames', 'cat eye shapes'],
    hairStyles: ['layered cuts', 'waves or curls', 'soft wispy bangs', 'side-parted styles'],
    clothingColors: ['soft colors', 'rounded patterns', 'ruffled details', 'flowing fabrics']
  },
  heart: {
    description: 'Heart-shaped faces have a wider forehead and cheekbones with a narrow jawline and chin. The face typically tapers to a point at the chin.',
    characteristics: 'Wide forehead with high cheekbones and a narrow chin',
    glasses: ['bottom-heavy frames', 'rimless styles', 'light-colored frames', 'oval shapes'],
    hairStyles: ['side-parted bangs', 'chin-length bobs', 'medium-length styles', 'layered cuts'],
    clothingColors: ['darker colors on top', 'statement necklaces', 'detailed or structured collars', 'balance-creating pieces']
  },
  diamond: {
    description: 'Diamond faces have narrow foreheads and jawlines with cheekbones at the widest point. The face has angular features with defined cheekbones.',
    characteristics: 'Narrow forehead and jawline with prominent cheekbones',
    glasses: ['cat eye', 'oval frames', 'rimless glasses', 'frames with detailing on top'],
    hairStyles: ['chin-length or longer styles', 'side-swept bangs', 'layers that add width', 'styles with volume at jawline'],
    clothingColors: ['balanced patterns', 'boat necks', 'strapless tops', 'statement earrings']
  },
  oblong: {
    description: 'Oblong faces are longer than they are wide with a long straight cheek line. The forehead, cheeks, and jawline are similar in width.',
    characteristics: 'Face length greater than width with a longer, straight cheek line',
    glasses: ['round', 'square', 'oversized frames', 'decorative temples'],
    hairStyles: ['bangs', 'layered cuts', 'styles with volume at the sides', 'shorter cuts'],
    clothingColors: ['horizontal patterns', 'crew necks', 'choker necklaces', 'turtlenecks']
  }
};

// Controller for handling face analysis
const analysisController = {
  /**
   * Analyze face shape and provide recommendations
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  analyzeFace: (req, res) => {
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
      
      // This is where we would perform actual face shape analysis
      // For now, we'll just return a random face shape
      const faceShapeKeys = Object.keys(faceShapes);
      const randomFaceShape = faceShapeKeys[Math.floor(Math.random() * faceShapeKeys.length)];
      const shapeData = faceShapes[randomFaceShape];
      
      res.status(200).json({
        success: true,
        analysis: {
          imagePath,
          faceShape: randomFaceShape,
          description: shapeData.description,
          characteristics: shapeData.characteristics,
          recommendations: {
            glasses: shapeData.glasses,
            hairStyles: shapeData.hairStyles,
            clothingColors: shapeData.clothingColors
          }
        }
      });
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error analyzing face shape'
      });
    }
  },

  /**
   * Get reference information about face shapes
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getFaceShapeReferences: (req, res) => {
    try {
      res.status(200).json({
        success: true,
        faceShapes
      });
    } catch (error) {
      console.error('Error fetching face shape references:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error fetching face shape information'
      });
    }
  },

  /**
   * Get recommendations for a specific face shape
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getRecommendations: (req, res) => {
    try {
      const { faceShape } = req.params;
      
      if (!faceShape || !faceShapes[faceShape]) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or missing face shape',
          validShapes: Object.keys(faceShapes)
        });
      }
      
      const shapeData = faceShapes[faceShape];
      
      res.status(200).json({
        success: true,
        faceShape,
        description: shapeData.description,
        characteristics: shapeData.characteristics,
        recommendations: {
          glasses: shapeData.glasses,
          hairStyles: shapeData.hairStyles,
          clothingColors: shapeData.clothingColors
        }
      });
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error fetching recommendations'
      });
    }
  }
};

module.exports = analysisController;