// backend/middleware/uploadValidation.js

export function onlyImages(req, file, cb) {
  // THE FIX: Instead of a fixed list, we check if the file's MIME type starts with 'image/'.
  // This accepts jpeg, png, gif, svg, webp, avif, and any other standard image format.
  const isImage = file.mimetype.startsWith('image/');
  
  if (isImage) {
    cb(null, true); // Accept the file
  } else {
    // Reject the file with a specific error
    cb(new Error('Only image files are allowed!'), false); 
  }
}

export function onlyPdf(req, file, cb) {
  const isPdf = file.mimetype === 'application/pdf';
  cb(isPdf ? null : new Error('Only PDF files are allowed!'), isPdf);
}