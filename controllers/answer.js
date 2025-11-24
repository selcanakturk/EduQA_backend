const Answer = require("../models/answer");
const Question = require("../models/question");
const CustomError = require("../helpers/error/customError");
const asyncErrorWrapper = require("express-async-handler");
const { updateReputation } = require("../helpers/reputation");
const { createNotification } = require("./notification");
const User = require("../models/user");

const addNewAnswerToQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { question_id } = req.params;
  const user_id = req.user.id;

  // Multer text field'ları req.body'ye koyar
  const content = req.body?.content;

  if (!content || (typeof content === 'string' && content.trim().length === 0)) {
    return next(new CustomError("Please provide the answer content", 400));
  }

  const question = await Question.findById(question_id);
  if (!question) {
    return next(new CustomError("Question not found", 404));
  }

  const attachments = req.savedFiles || [];

  const answer = await Answer.create({
    content: content.trim(),
    question: question_id,
    user: user_id,
    attachments: attachments
  });
  await updateReputation(user_id, 10);

  // Bildirim oluştur
  if (question.user.toString() !== user_id) {
    await createNotification({
      userId: question.user,
      type: "answer",
      message: `${req.user.name} soruna cevap verdi`,
      questionId: question_id,
      answerId: answer._id,
      fromUserId: user_id,
    });
  }

  return res.status(201).json({
    success: true,
    data: answer
  });
});

const getAllAnswersByQuestion = asyncErrorWrapper(async (req, res, next) => {
  return res.status(200).json(res.queryResults);
});
const getSingleAnswer = asyncErrorWrapper(async (req, res, next) => {
  const { answer_id } = req.params;

  const answer = await Answer.findById(answer_id)
    .populate({
      path: "user",
      select: "name profile_image"
    })
    .populate({
      path: "question",
      select: "title content"
    });

  res.status(200).json({
    success: true,
    data: answer
  });
});
const editAnswer = asyncErrorWrapper(async (req, res, next) => {
  const { content } = req.body;
  const { answer_id } = req.params;

  let answer = await Answer.findById(answer_id);
  answer.content = content;
  await answer.save();

  res.status(200).json({
    success: true,
    message: "Answer updated successfully",
    data: answer
  });
});

const deleteAnswer = asyncErrorWrapper(async (req, res, next) => {
  const { question_id, answer_id } = req.params;
  const user_id = req.user.id;

  await Answer.findByIdAndDelete(answer_id);
  const question = await Question.findById(question_id);
  question.answers = question.answers.filter(
    (ansId) => ansId.toString() !== answer_id
  );
  question.answerCount = Math.max((question.answerCount || 1) - 1, 0);
  await question.save();
  await updateReputation(user_id, -10);
  return res.status(200).json({
    success: true,
    message: "Answer deleted successfully",
    answerCount: question.answerCount
  });
});
const likeAnswer = asyncErrorWrapper(async (req, res, next) => {
  const { answer_id } = req.params;
  const userId = req.user.id;

  const answer = await Answer.findById(answer_id).populate("user");
  if (!answer) return next(new CustomError("Answer not found", 404));

  if (answer.likes.includes(userId)) {
    return next(new CustomError("You already liked this answer", 400));
  }

  answer.likes.push(userId);
  await answer.save();

  // Cevap beğeni bildirimi
  const answerUserId = answer.user?._id || answer.user;
  if (answerUserId && answerUserId.toString() !== userId) {
    await createNotification({
      userId: answerUserId,
      type: "like",
      message: `${req.user.name} cevabını beğendi`,
      questionId: answer.question,
      answerId: answer_id,
      fromUserId: userId,
    });
  }

  const question = await Question.findById(answer.question).populate("answers");
  const best = await Answer.find({ question: question._id })
    .populate("user")
    .sort({ likes: -1, createdAt: -1 })
    .limit(1);

  if (best.length > 0 && (!question.bestAnswer || question.bestAnswer.toString() !== best[0]._id.toString())) {
    question.bestAnswer = best[0]._id;
    await question.save();

    const bestAnswerUserId = best[0].user?._id || best[0].user;
    await updateReputation(bestAnswerUserId, 15);

    // En iyi cevap bildirimi
    if (bestAnswerUserId && bestAnswerUserId.toString() !== userId) {
      await createNotification({
        userId: bestAnswerUserId,
        type: "best_answer",
        message: `Cevabın en iyi cevap seçildi`,
        questionId: question._id,
        answerId: best[0]._id,
        fromUserId: userId,
      });
    }
  }

  res.status(200).json({
    success: true,
    message: "Answer liked successfully",
    likesCount: answer.likes.length,
    bestAnswer: question.bestAnswer
  });
});
const undoLikeAnswer = asyncErrorWrapper(async (req, res, next) => {
  const { answer_id } = req.params;
  const userId = req.user.id;

  const answer = await Answer.findById(answer_id);
  if (!answer) return next(new CustomError("Answer not found", 404));

  if (!answer.likes.includes(userId)) {
    return next(new CustomError("You have not liked this answer yet", 400));
  }
  answer.likes = answer.likes.filter((id) => id.toString() !== userId);
  await answer.save();

  const question = await Question.findById(answer.question);
  const best = await Answer.find({ question: question._id })
    .sort({ likes: -1, createdAt: -1 })
    .limit(1);

  question.bestAnswer = best.length > 0 ? best[0]._id : null;
  await question.save();

  res.status(200).json({
    success: true,
    message: "Answer like removed successfully",
    likesCount: answer.likes.length,
    bestAnswer: question.bestAnswer
  });
});




module.exports = {
  addNewAnswerToQuestion,
  getAllAnswersByQuestion,
  getSingleAnswer,
  editAnswer,
  deleteAnswer,
  likeAnswer,
  undoLikeAnswer

};