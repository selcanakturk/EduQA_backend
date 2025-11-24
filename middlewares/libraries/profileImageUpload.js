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
    const savedProfileImage = `${req.user.id}_${Date.now()}${ext}`;
    req.savedProfileImage = `uploads/${savedProfileImage}`;
    cb(null, savedProfileImage);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new CustomError('Only image files (jpeg, jpg, png) are allowed', 400), false);
  }
};

const profileImageUpload = multer({ storage, fileFilter });
module.exports = profileImageUpload;