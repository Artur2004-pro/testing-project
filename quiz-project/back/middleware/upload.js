const multer = require('multer');
const path = require('path');

/**
 * Multer Configuration for Quiz Image Upload
 * @description Handles file upload for quiz images
 */

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/quiz-images/');
    },
    filename: function (req, file, cb) {
        // Create unique filename: quiz-{timestamp}-{random}.{ext}
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'quiz-' + uniqueSuffix + ext);
    }
});

// File filter - accept only images
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        console.log('✅ File accepted:', file.originalname);
        return cb(null, true);
    } else {
        console.log('❌ File rejected:', file.originalname);
        cb(new Error('Only image files are allowed (jpg, jpeg, png, gif, webp)'));
    }
};

// Create multer upload instance
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max file size
    },
    fileFilter: fileFilter
});

module.exports = upload;









