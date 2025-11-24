const express = require('express');
const { getAccessToRoute,getAdminAccess } = require('../middlewares/authorization/auth');
const { blockUser,unblockUser,deleteUser } = require('../controllers/admin');

const router = express.Router();

router.use([getAccessToRoute, getAdminAccess]);
router.get("/", (req, res,next ) => {
  res.status(200).json({
    success: true,
    message: 'Welcome, Admin!',
    //admin: req.user
  });
});
router.put('/block/:id', blockUser);
router.put('/unblock/:id',unblockUser);
router.delete('/delete/:id',deleteUser);

module.exports = router;