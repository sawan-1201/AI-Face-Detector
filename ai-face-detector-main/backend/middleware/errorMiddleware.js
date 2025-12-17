/**
 * Error handling middleware for consistent API error responses
 * @param {Object} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const errorHandler = (err, req, res, next) => {
  // Log the error for server-side debugging
  console.error(`ERROR: ${err.message}`);
  console.error(err.stack);
  
  // Get status code or default to 500 if it was a success response
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  // Format error response
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected error occurred',
    // Include stack trace in development but not in production
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    // Include error code if available
    errorCode: err.code || null,
    // Include validation errors if available (useful for form validation)
    validationErrors: err.validationErrors || null
  });
};

/**
 * Catch 404 errors for routes that don't exist
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Handle file upload errors from multer
 * @param {Object} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const multerErrorHandler = (err, req, res, next) => {
  if (err.name === 'MulterError') {
    let message = 'File upload error';
    
    // Customize messages based on Multer error code
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = `File too large. Maximum size is ${process.env.MAX_FILE_SIZE || '5MB'}`;
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected field name in upload';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files uploaded';
        break;
      default:
        message = err.message;
    }
    
    res.status(400).json({
      success: false,
      message: message,
      errorCode: err.code
    });
  } else {
    // Pass to the main error handler for other errors
    next(err);
  }
};

/**
 * Validate API request data
 * @param {Object} schema - Validation schema
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    if (!schema) return next();

    // Extract request parts to validate based on method
    const dataToValidate = req.method === 'GET' ? req.query : req.body;
    
    try {
      // This is a simple validation example
      // In a real app, you might use Joi, Yup, or express-validator
      const missingFields = [];
      const requiredFields = schema.required || [];
      
      for (const field of requiredFields) {
        if (!dataToValidate[field]) {
          missingFields.push(field);
        }
      }
      
      if (missingFields.length > 0) {
        const error = new Error(`Missing required fields: ${missingFields.join(', ')}`);
        error.validationErrors = missingFields.map(field => ({
          field,
          message: `The ${field} field is required`
        }));
        res.status(400);
        throw error;
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  errorHandler,
  notFound,
  multerErrorHandler,
  validateRequest
};