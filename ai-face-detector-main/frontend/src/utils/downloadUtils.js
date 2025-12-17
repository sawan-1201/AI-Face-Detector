import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Generate a JPEG image from a DOM element
 * @param {HTMLElement} element - The DOM element to capture
 * @param {Object} options - Options for image generation
 * @returns {Promise<string>} Promise resolving to image data URL
 */
export const generateJPEG = async (element, options = {}) => {
  if (!element) {
    throw new Error('No element provided for JPEG generation');
  }
  
  try {
    const defaultOptions = {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    };
    
    const canvas = await html2canvas(element, { ...defaultOptions, ...options });
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch (error) {
    console.error('Error generating JPEG:', error);
    throw new Error('Failed to generate JPEG image');
  }
};

/**
 * Generate a PDF document from a DOM element
 * @param {HTMLElement} element - The DOM element to capture
 * @param {Object} options - Options for PDF generation
 * @returns {Promise<jsPDF>} Promise resolving to jsPDF instance
 */
export const generatePDF = async (element, options = {}) => {
  if (!element) {
    throw new Error('No element provided for PDF generation');
  }
  
  try {
    // Default options
    const {
      filename = 'face-analysis.pdf',
      pageTitle = 'Face Shape Analysis Results',
      imageQuality = 0.9,
      margin = 10, // margin in mm
      scale = 2
    } = options;
    
    // Create canvas from element
    const canvas = await html2canvas(element, {
      scale: scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    });
    
    // Get image data
    const imageData = canvas.toDataURL('image/jpeg', imageQuality);
    
    // Initialize PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // PDF dimensions
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Calculate image dimensions to fit in PDF with margins
    const canvasAspectRatio = canvas.width / canvas.height;
    let imgWidth = pdfWidth - (margin * 2);
    let imgHeight = imgWidth / canvasAspectRatio;
    
    // Adjust if image is too tall
    if (imgHeight > pdfHeight - (margin * 2) - 20) { // 20mm extra for title and footer
      imgHeight = pdfHeight - (margin * 2) - 20;
      imgWidth = imgHeight * canvasAspectRatio;
    }
    
    // Add title
    pdf.setFontSize(16);
    pdf.setTextColor(0, 0, 0);
    pdf.text(pageTitle, pdfWidth / 2, margin + 10, { align: 'center' });
    
    // Add image
    pdf.addImage(
      imageData,
      'JPEG',
      (pdfWidth - imgWidth) / 2, // Center image
      margin + 15, // Position below title
      imgWidth,
      imgHeight
    );
    
    // Add footer with date
    const dateStr = new Date().toLocaleDateString();
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated on ${dateStr} by Face Detector AI`, pdfWidth / 2, pdfHeight - margin, { align: 'center' });
    
    return pdf;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF document');
  }
};

/**
 * Download a file from a data URL
 * @param {string} dataUrl - The data URL
 * @param {string} filename - The filename for the download
 */
export const downloadFromDataUrl = (dataUrl, filename) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Download analysis results as JPEG
 * @param {HTMLElement} element - The element containing results
 * @param {string} faceShape - The detected face shape
 */
export const downloadAsJPEG = async (element, faceShape) => {
  try {
    const imageData = await generateJPEG(element);
    downloadFromDataUrl(imageData, `face-analysis-${faceShape}.jpg`);
  } catch (error) {
    console.error('Error downloading as JPEG:', error);
    throw error;
  }
};

/**
 * Download analysis results as PDF
 * @param {HTMLElement} element - The element containing results
 * @param {string} faceShape - The detected face shape
 */
export const downloadAsPDF = async (element, faceShape) => {
  try {
    const pdf = await generatePDF(element, {
      filename: `face-analysis-${faceShape}.pdf`,
      pageTitle: `Face Shape Analysis: ${faceShape.charAt(0).toUpperCase() + faceShape.slice(1)}`
    });
    
pdf.save(`face-analysis-${faceShape}.pdf`);
  } catch (error) {
    console.error('Error downloading as PDF:', error);
    throw error;
  }
};

/**
 * Format analysis data for PDF content
 * @param {Object} analysisData - The face analysis data
 * @returns {Object} Formatted content for PDF
 */
export const formatAnalysisDataForPDF = (analysisData) => {
  const { faceShape, description, recommendations } = analysisData;
  
  // Format recommendations into bullet points
  const formatBulletPoints = (items) => {
    return items.map(item => `• ${item}`).join('\n');
  };
  
  return {
    title: `Face Shape Analysis: ${faceShape.charAt(0).toUpperCase() + faceShape.slice(1)}`,
    description,
    sections: [
      {
        heading: 'Glasses Recommendations',
        content: formatBulletPoints(recommendations.glasses)
      },
      {
        heading: 'Hairstyle Recommendations',
        content: formatBulletPoints(recommendations.hairStyles)
      },
      {
        heading: 'Clothing & Color Recommendations',
        content: formatBulletPoints(recommendations.clothingColors)
      }
    ],
    footer: `Generated on ${new Date().toLocaleDateString()} by Face Detector AI`
  };
};

/**
 * Create a custom styled PDF (alternative to html2canvas approach)
 * @param {Object} analysisData - The face analysis data
 * @param {string} imageUrl - URL of the analyzed face image
 * @returns {Promise<jsPDF>} Promise resolving to jsPDF instance
 */
export const createCustomPDF = async (analysisData, imageUrl) => {
  try {
    // Format analysis data for PDF
    const formattedData = formatAnalysisDataForPDF(analysisData);
    
    // Initialize PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // PDF dimensions
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 15; // margin in mm
    
    // Add title
    pdf.setFontSize(20);
    pdf.setTextColor(0, 51, 153); // Dark blue
    pdf.text(formattedData.title, pdfWidth / 2, margin, { align: 'center' });
    
    // Add image
    if (imageUrl) {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      const imgLoaded = new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });
      
      await imgLoaded;
      
      // Calculate image dimensions
      const imgAspectRatio = img.width / img.height;
      const imgWidth = 80; // fixed width in mm
      const imgHeight = imgWidth / imgAspectRatio;
      
      // Add image centered
      const imgX = (pdfWidth - imgWidth) / 2;
      const imgY = margin + 10;
      
      // Add image from data URL
      pdf.addImage(
        img, 
        'JPEG', 
        imgX, 
        imgY, 
        imgWidth, 
        imgHeight
      );
      
      // Update vertical position for next content
      var yPos = imgY + imgHeight + 10;
    } else {
      var yPos = margin + 10;
    }
    
    // Add description
    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0); // Black
    
    // Add multiline text with wrapping
    const splitDescription = pdf.splitTextToSize(formattedData.description, pdfWidth - (margin * 2));
    pdf.text(splitDescription, margin, yPos);
    
    // Update vertical position
    yPos += (splitDescription.length * 7) + 10;
    
    // Add recommendations sections
    formattedData.sections.forEach(section => {
      // Add section heading
      pdf.setFontSize(14);
      pdf.setTextColor(0, 102, 204); // Medium blue
      pdf.text(section.heading, margin, yPos);
      yPos += 7;
      
      // Add section content
      pdf.setFontSize(11);
      pdf.setTextColor(0, 0, 0);
      const splitContent = pdf.splitTextToSize(section.content, pdfWidth - (margin * 2));
      pdf.text(splitContent, margin, yPos);
      
      // Update vertical position
      yPos += (splitContent.length * 6) + 10;
      
      // Check if we need a new page
      if (yPos > pdfHeight - 20) {
        pdf.addPage();
        yPos = margin;
      }
    });
    
    // Add footer
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(formattedData.footer, pdfWidth / 2, pdfHeight - 10, { align: 'center' });
    
    return pdf;
  } catch (error) {
    console.error('Error creating custom PDF:', error);
    throw new Error('Failed to create custom PDF document');
  }
};

export default {
  generateJPEG,
  generatePDF,
  downloadFromDataUrl,
  downloadAsJPEG,
  downloadAsPDF,
  formatAnalysisDataForPDF,
  createCustomPDF
};