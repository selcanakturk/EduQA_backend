const express = require('express');
const { register, login, getUser, logout, imageUpload, forgotPassword, resetPassword, editDetails } = require('../controllers/auth');
const { getAccessToRoute } = require('../middlewares/authorization/auth');
const profileImageUpload = require('../middlewares/libraries/profileImageUpload');
const { authLimiter, fileUploadLimiter } = require('../middlewares/security/rateLimiter');

const router = express.Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/profile", getAccessToRoute, getUser);
router.get("/logout", getAccessToRoute, logout);
router.post("/forgotpassword", forgotPassword);
router.put("/resetpassword/:resetPasswordToken", resetPassword);
router.put("/edit", getAccessToRoute, editDetails);
router.post("/upload", [getAccessToRoute, fileUploadLimiter, profileImageUpload.single("profile_image")],
    imageUpload
);

module.exports = router;