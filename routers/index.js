const express = require('express');
const question = require("./question");
const auth = require("./auth");
const user = require("./user");
const admin = require("./admin");
const notification = require("./notification");
const bookmark = require("./bookmark");
//  /api
const router = express.Router();

router.use("/questions", question);
router.use("/auth", auth);
router.use("/users", user);
router.use("/admin", admin);
router.use("/notifications", notification);
router.use("/bookmarks", bookmark);

module.exports = router;