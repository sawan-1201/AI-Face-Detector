const path = require('path');
const fs = require('fs');

// Controller for handling file uploads
const uploadController = {
  /**
   * Upload a single image file
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  uploadImage: (req, res) => {
    try {
      // Check if file exists in request (handled by multer middleware)
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          message: 'No file uploaded or invalid file type' 
        });
      }

      // Return successful response with file details
      res.status(200).json({
        success: true,
        message: 'File uploaded successfully',
        file: {
          filename: req.file.filename,
          path: `/uploads/${req.file.filename}`,
          size: req.file.size,
          mimetype: req.file.mimetype
        }
      });
    } catch (error) {
      console.error('Upload controller error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Error processing file upload' 
      });
    }
  },

  /**
   * Get all uploaded images
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getAllImages: (req, res) => {
    try {
      const uploadsDir = path.join(__dirname, '../uploads');
      
      // Check if uploads directory exists
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
        return res.status(200).json({
          success: true,
          files: []
        });
      }
      
      // Read directory contents
      fs.readdir(uploadsDir, (err, files) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Error reading uploads directory' 
          });
        }
        
        // Filter only image files
        const imageFiles = files.filter(file => {
          const ext = path.extname(file).toLowerCase();
          return ['.jpg', '.jpeg', '.png'].includes(ext);
        });
        
        const filesList = imageFiles.map(file => ({
          filename: file,
          path: `/uploads/${file}`,
          url: `${req.protocol}://${req.get('host')}/uploads/${file}`
        }));
        
        res.status(200).json({
          success: true,
          files: filesList
        });
      });
    } catch (error) {
      console.error('Get all images error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Error retrieving images' 
      });
    }
  },

  /**
   * Delete an uploaded image
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  deleteImage: (req, res) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join(__dirname, '../uploads', filename);
      
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ 
          success: false, 
          message: 'File not found' 
        });
      }
      
      // Delete the file
      fs.unlinkSync(filePath);
      
      res.status(200).json({
        success: true,
        message: 'File deleted successfully'
      });
    } catch (error) {
      console.error('Delete image error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Error deleting image' 
      });
    }
  }
};

module.exports = uploadController;