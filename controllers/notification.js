const Notification = require("../models/notification");
const CustomError = require("../helpers/error/customError");
const asyncErrorWrapper = require("express-async-handler");

const getMyNotifications = asyncErrorWrapper(async (req, res, next) => {
    const userId = req.user.id;
    const notifications = await Notification.find({ user: userId })
        .populate("fromUser", "name profile_image")
        .populate("question", "title")
        .populate("answer", "content")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

    const unreadCount = await Notification.countDocuments({
        user: userId,
        read: false,
    });

    res.status(200).json({
        success: true,
        data: notifications,
        unreadCount,
    });
});

const markAsRead = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
        _id: id,
        user: userId,
    });

    if (!notification) {
        return next(new CustomError("Notification not found", 404));
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({
        success: true,
        message: "Notification marked as read",
        data: notification,
    });
});

const markAllAsRead = asyncErrorWrapper(async (req, res, next) => {
    const userId = req.user.id;

    await Notification.updateMany(
        { user: userId, read: false },
        { read: true }
    );

    res.status(200).json({
        success: true,
        message: "All notifications marked as read",
    });
});

const createNotification = asyncErrorWrapper(async (data) => {
    const { userId, type, message, questionId, answerId, fromUserId } = data;

    await Notification.create({
        user: userId,
        type,
        message,
        question: questionId,
        answer: answerId,
        fromUser: fromUserId,
    });
});

module.exports = {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    createNotification,
};

