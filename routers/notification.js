const express = require("express");
const { getAccessToRoute } = require("../middlewares/authorization/auth");
const {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
} = require("../controllers/notification");

const router = express.Router();

router.get("/", getAccessToRoute, getMyNotifications);
router.put("/:id/read", getAccessToRoute, markAsRead);
router.put("/read-all", getAccessToRoute, markAllAsRead);

module.exports = router;

