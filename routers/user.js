const express = require('express');
const {getSingleUser,getAllUsers} = require("../controllers/user.js");
const {checkUserExits} = require('../middlewares/database/databaseErrorHelpers.js');
const userQueryMiddleware = require("../middlewares/query/userQueryMiddleware");
const User = require("../models/user");
const router = express.Router();

router.get("/",userQueryMiddleware(User),getAllUsers);
router.get("/:id",checkUserExits,getSingleUser);

module.exports = router;