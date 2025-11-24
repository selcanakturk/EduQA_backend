const multer = require('multer');
const path = require('path');
const CustomError = require('../../helpers/error/customError');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const rootDir = path.dirname(require.main.filename);
        cb(null, path.join(rootDir, 'public/uploads'));
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const filename = `${req.user.id}_${Date.now()}_${Math.round(Math.random() * 1E9)}${ext}`;
        if (!req.savedFiles) {
            req.savedFiles = [];
        }
        req.savedFiles.push(`uploads/${filename}`);
        cb(null, filename);
    },
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        cb(null, true);
    } else {
        cb(new CustomError('Sadece resim (jpeg, jpg, png, gif) ve belge (pdf, doc, docx, txt) dosyaları yüklenebilir', 400), false);
    }
};

const fileUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
});

module.exports = fileUpload;

