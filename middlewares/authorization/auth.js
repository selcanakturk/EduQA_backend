const CustomError = require("../../helpers/error/customError");
const jwt = require("jsonwebtoken");
const asyncErrorWrapper = require("express-async-handler");
const User = require("../../models/user");
const Question = require("../../models/question");
const Answer = require("../../models/answer");
const { isTokenIncluded, getAccessTokenFromHeader } = require("../../helpers/authorization/tokenHelpers");


const getAccessToRoute = (req, res, next) => {
  const { JWT_SECRET_KEY } = process.env;

  if (!isTokenIncluded(req)) {
    return next(
      new CustomError("You are not authorized to access this route", 401)
    );
  }

  const accessToken = getAccessTokenFromHeader(req);

  if (!accessToken) {
    return next(
      new CustomError("Authentication token could not be resolved", 401)
    );
  }

  try {
    // Token’ı verify et ama expiration kontrolünü devre dışı bırak
    const decoded = jwt.verify(accessToken, JWT_SECRET_KEY, {
      ignoreExpiration: true,
    });

    // Eğer token decode edilememişse geçersiz
    if (!decoded) {
      return next(new CustomError("Invalid token", 401));
    }

    console.log("Token successfully verified!");
    console.log("Decoded payload:", decoded);

    req.user = {
      id: decoded.id,
      name: decoded.name,
      role: decoded.role,
    };
    next();
  } catch (err) {
    console.log("JWT verify error:", err.name, err.message);
    return next(new CustomError("Invalid or expired token", 401));
  }
};
const getAdminAccess = asyncErrorWrapper(async (req, res, next) => {
  const { id } = req.user;
  const user = await User.findById(id);

  if (req.user.role !== 'admin') {
    return next(new CustomError('Only admins can access this route', 403));
  }
  next();
});
const getQuestionOwnerAccess = asyncErrorWrapper(async (req, res, next) => {
  const userId = req.user.id;
  const questionId = req.params.id;

  const question = await Question.findById(questionId);

  if (question.user.toString() !== userId) {
    return next(new CustomError("You are not authorized to modify this question", 403));
  }
  next();
});
const getAnswerOwnerAccess = asyncErrorWrapper(async (req, res, next) => {
  const userId = req.user.id;
  const answerId = req.params.answer_id;

  const answer = await Answer.findById(answerId);

  if (answer.user.toString() !== userId) {
    return next(new CustomError("You are not authorized to modify this answer", 403));
  }
  next();
});

module.exports = {
  getAccessToRoute,
  getAdminAccess,
  getQuestionOwnerAccess,
  getAnswerOwnerAccess
};