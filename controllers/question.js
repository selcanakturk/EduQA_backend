const CustomError = require("../helpers/error/customError");
const Question = require("../models/question");
const Answer = require("../models/answer");
const asyncErrorWrapper = require("express-async-handler");
const { updateReputation } = require("../helpers/reputation");
const { createNotification } = require("./notification");

const askNewQuestion = asyncErrorWrapper(async (req, res, next) => {
  // Multer text field'ları req.body'ye koyar
  const title = req.body.title;
  const content = req.body.content;
  let tags = req.body.tags;

  // Multer ile FormData'dan gelen tags array veya string olabilir
  if (!tags) {
    tags = [];
  } else if (typeof tags === 'string') {
    // Eğer string ise, array'e çevir
    if (tags.startsWith('[')) {
      try {
        tags = JSON.parse(tags);
      } catch {
        tags = tags.split(',').map(t => t.trim()).filter(Boolean);
      }
    } else {
      tags = tags.split(',').map(t => t.trim()).filter(Boolean);
    }
  } else if (!Array.isArray(tags)) {
    // Eğer array değilse, array'e çevir
    tags = [tags].filter(Boolean);
  }

  // Boş string'leri filtrele
  tags = tags.filter(tag => tag && tag.trim().length > 0);

  if (!title || (typeof title === 'string' && title.trim().length < 10)) {
    return next(new CustomError("Please provide a title (min 10 characters)", 400));
  }

  if (!content || (typeof content === 'string' && content.trim().length < 20)) {
    return next(new CustomError("Please provide the content (min 20 characters)", 400));
  }

  const attachments = req.savedFiles || [];

  const question = await Question.create({
    title: title.trim(),
    content: content.trim(),
    tags,
    user: req.user.id, // kim sorduysa o kullanıcı
    attachments: attachments
  });
  await updateReputation(req.user.id, 5);
  res.status(200).json({
    success: true,
    data: question
  });
});

const getAllQuestions = asyncErrorWrapper(async (req, res, next) => {
  res.status(200).json(res.queryResults);
});

const getMyQuestions = asyncErrorWrapper(async (req, res, next) => {
  const userId = req.user.id;
  const questions = await Question.find({ user: userId })
    .populate("user", "name profile_image")
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: questions,
    total: questions.length,
  });
});


const getSingleQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;

  const question = await Question.findById(id)
    .populate({
      path: "user",
      select: "name profile_image reputation"
    })
    .lean();

  if (!question) {
    return next(new CustomError("Question not found", 404));
  }

  const answers = await Answer.find({ question: id })
    .populate("user", "name profile_image reputation")
    .lean();

  const bestAnswer = answers.sort((a, b) => b.likes.length - a.likes.length)[0] || null;

  res.status(200).json({
    success: true,
    data: {
      ...question,
      answers,
      bestAnswer,
    },
  });
});
const editQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;
  const { title, content } = req.body;
  let tags = req.body.tags;
  let filesToRemove = req.body.filesToRemove;

  // Handle tags from FormData (can be string or array)
  if (!tags) {
    tags = [];
  } else if (typeof tags === 'string') {
    if (tags.startsWith('[')) {
      try {
        tags = JSON.parse(tags);
      } catch {
        tags = tags.split(',').map(t => t.trim()).filter(Boolean);
      }
    } else {
      tags = tags.split(',').map(t => t.trim()).filter(Boolean);
    }
  } else if (!Array.isArray(tags)) {
    tags = [tags].filter(Boolean);
  }
  tags = tags.filter(tag => tag && tag.trim().length > 0);

  // Handle filesToRemove
  if (filesToRemove) {
    try {
      if (typeof filesToRemove === 'string') {
        filesToRemove = JSON.parse(filesToRemove);
      }
    } catch (err) {
      filesToRemove = [];
    }
  } else {
    filesToRemove = [];
  }

  if (!title || title.trim().length < 10) {
    return next(new CustomError("Please provide a title (min 10 characters)", 400));
  }

  if (!content || content.trim().length < 20) {
    return next(new CustomError("Please provide the content (min 20 characters)", 400));
  }

  let question = await Question.findById(id);

  question.title = title.trim();
  question.content = content.trim();
  question.tags = tags;

  // Handle attachments: remove specified files, then add new ones
  if (Array.isArray(question.attachments)) {
    // Remove files that are marked for removal
    question.attachments = question.attachments.filter(
      (file) => !filesToRemove.includes(file)
    );
  } else {
    question.attachments = [];
  }

  // Add new files if provided
  if (req.savedFiles && req.savedFiles.length > 0) {
    question.attachments = [...(question.attachments || []), ...req.savedFiles];
  }

  question.slug = question.title.toLowerCase().split(" ").join("-");

  await question.save();

  res.status(200).json({
    success: true,
    message: "Question updated successfully",
    data: question
  });
});
const deleteQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;

  const question = await Question.findById(id);
  await question.deleteOne();

  await updateReputation(question.user, -5);
  res.status(200).json({
    success: true,
    message: "Question deleted successfully"
  });
});
const likeQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params; // question id
  const userId = req.user.id;

  const question = await Question.findById(id);

  if (question.likes.includes(userId)) {
    return next(new CustomError("You Already liked this question", 400));
  }
  question.likes.push(userId);
  question.likeCount = question.likes.length;
  await question.save();

  await updateReputation(question.user, 10);

  // Bildirim oluştur
  if (question.user.toString() !== userId) {
    await createNotification({
      userId: question.user,
      type: "like",
      message: `${req.user.name} sorunu beğendi`,
      questionId: id,
      fromUserId: userId,
    });
  }

  res.status(200).json({
    success: true,
    message: "Question liked",
    likeCount: question.likeCount,
    data: question
  });
});
const undoLikeQuestion = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const question = await Question.findById(id);

  if (!question.likes.includes(userId)) {
    return next(new CustomError("You have not liked this question yet", 400));
  }

  question.likes = question.likes.filter(
    (likeId) => likeId.toString() !== userId
  );
  question.likeCount = question.likes.length;
  await question.save();
  await updateReputation(question.user, -10);
  res.status(200).json({
    success: true,
    message: "Like removed successfully",
    likeCount: question.likeCount,
  });
});

const selectBestAnswer = asyncErrorWrapper(async (req, res, next) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { answer_id } = req.body;

  const question = await Question.findById(id);
  if (!question) {
    return next(new CustomError("Question not found", 404));
  }
  if (question.user.toString() !== req.user.id) {
    return next(
      new CustomError("Only the question owner can select the best answer", 403)
    );
  }
  const answer = await Answer.findById(answer_id);
  if (!answer) {
    return next(new CustomError("Answer not found", 404));
  }
  if (question.bestAnswer && question.bestAnswer.toString() === answer_id) {
    return next(new CustomError("This answer is already selected as best", 400));
  }
  question.bestAnswer = answer_id;
  await question.save();

  await updateReputation(answer.user, 50);

  // En iyi cevap bildirimi
  if (answer.user.toString() !== userId) {
    await createNotification({
      userId: answer.user,
      type: "best_answer",
      message: `${req.user.name} cevabını en iyi cevap seçti`,
      questionId: id,
      answerId: answer_id,
      fromUserId: userId,
    });
  }

  res.status(200).json({
    success: true,
    message: "Best answer selected successfully",
    data: question,
  });
});

const markAsSolved = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const question = await Question.findById(id);
  if (!question) {
    return next(new CustomError("Question not found", 404));
  }

  if (question.user.toString() !== userId) {
    return next(
      new CustomError("Only the question owner can mark the question as solved", 403)
    );
  }

  if (question.solved) {
    return next(new CustomError("Question is already marked as solved", 400));
  }

  question.solved = true;
  question.solvedAt = new Date();
  await question.save();

  res.status(200).json({
    success: true,
    message: "Question marked as solved",
    data: question,
  });
});

const markAsUnsolved = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const question = await Question.findById(id);
  if (!question) {
    return next(new CustomError("Question not found", 404));
  }

  if (question.user.toString() !== userId) {
    return next(
      new CustomError("Only the question owner can mark the question as unsolved", 403)
    );
  }

  if (!question.solved) {
    return next(new CustomError("Question is not marked as solved", 400));
  }

  question.solved = false;
  question.solvedAt = undefined;
  await question.save();

  res.status(200).json({
    success: true,
    message: "Question marked as unsolved",
    data: question,
  });
});

module.exports = {
  askNewQuestion,
  getAllQuestions,
  getMyQuestions,
  getSingleQuestion,
  editQuestion,
  deleteQuestion,
  likeQuestion,
  undoLikeQuestion,
  selectBestAnswer,
  markAsSolved,
  markAsUnsolved,
};