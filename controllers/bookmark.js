const Question = require("../models/question");
const Answer = require("../models/answer");
const User = require("../models/user");
const CustomError = require("../helpers/error/customError");
const asyncErrorWrapper = require("express-async-handler");

const saveQuestion = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const question = await Question.findById(id);
    if (!question) {
        return next(new CustomError("Question not found", 404));
    }

    const user = await User.findById(userId);
    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    if (user.savedQuestions.includes(id)) {
        return next(new CustomError("Question is already saved", 400));
    }

    user.savedQuestions.push(id);
    await user.save();

    res.status(200).json({
        success: true,
        message: "Question saved successfully",
        data: user.savedQuestions,
    });
});

const unsaveQuestion = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    if (!user.savedQuestions.includes(id)) {
        return next(new CustomError("Question is not saved", 400));
    }

    user.savedQuestions = user.savedQuestions.filter(
        (qId) => qId.toString() !== id
    );
    await user.save();

    res.status(200).json({
        success: true,
        message: "Question unsaved successfully",
        data: user.savedQuestions,
    });
});

const saveAnswer = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const answer = await Answer.findById(id);
    if (!answer) {
        return next(new CustomError("Answer not found", 404));
    }

    const user = await User.findById(userId);
    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    if (user.savedAnswers.includes(id)) {
        return next(new CustomError("Answer is already saved", 400));
    }

    user.savedAnswers.push(id);
    await user.save();

    res.status(200).json({
        success: true,
        message: "Answer saved successfully",
        data: user.savedAnswers,
    });
});

const unsaveAnswer = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    if (!user.savedAnswers.includes(id)) {
        return next(new CustomError("Answer is not saved", 400));
    }

    user.savedAnswers = user.savedAnswers.filter(
        (aId) => aId.toString() !== id
    );
    await user.save();

    res.status(200).json({
        success: true,
        message: "Answer unsaved successfully",
        data: user.savedAnswers,
    });
});

const getSavedQuestions = asyncErrorWrapper(async (req, res, next) => {
    const userId = req.user.id;

    const user = await User.findById(userId).populate({
        path: "savedQuestions",
        populate: {
            path: "user",
            select: "name profile_image",
        },
    });

    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        data: user.savedQuestions || [],
        total: user.savedQuestions?.length || 0,
    });
});

const getSavedAnswers = asyncErrorWrapper(async (req, res, next) => {
    const userId = req.user.id;

    const user = await User.findById(userId).populate({
        path: "savedAnswers",
        populate: [
            {
                path: "user",
                select: "name profile_image",
            },
            {
                path: "question",
                select: "title _id",
            },
        ],
    });

    if (!user) {
        return next(new CustomError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        data: user.savedAnswers || [],
        total: user.savedAnswers?.length || 0,
    });
});

module.exports = {
    saveQuestion,
    unsaveQuestion,
    saveAnswer,
    unsaveAnswer,
    getSavedQuestions,
    getSavedAnswers,
};

