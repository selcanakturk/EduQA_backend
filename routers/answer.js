const express = require("express");
const { getAccessToRoute } = require("../middlewares/authorization/auth");

const {
  addNewAnswerToQuestion,
  getAllAnswersByQuestion,
  getSingleAnswer,
  editAnswer,
  deleteAnswer,
  likeAnswer,
  undoLikeAnswer
} = require("../controllers/answer");
const { checkQuestionAndAnswerExist } = require("../middlewares/database/databaseErrorHelpers");
const { getAnswerOwnerAccess } = require("../middlewares/authorization/auth");
const answerQueryMiddleware = require("../middlewares/query/answerQueryMiddleware");
const Answer = require("../models/answer");
const fileUpload = require("../middlewares/libraries/fileUpload");



const router = express.Router({ mergeParams: true });

router.post("/", [getAccessToRoute, fileUpload.array("attachments", 5)], addNewAnswerToQuestion);
router.get("/", answerQueryMiddleware(Answer), getAllAnswersByQuestion);
router.get("/:answer_id", checkQuestionAndAnswerExist, getSingleAnswer);
router.put("/:answer_id/edit", [getAccessToRoute, checkQuestionAndAnswerExist, getAnswerOwnerAccess], editAnswer);
router.delete("/:answer_id", [getAccessToRoute, checkQuestionAndAnswerExist, getAnswerOwnerAccess], deleteAnswer);
router.put("/:answer_id/like", [getAccessToRoute, checkQuestionAndAnswerExist], likeAnswer);
router.put("/:answer_id/undo_like", [getAccessToRoute, checkQuestionAndAnswerExist], undoLikeAnswer);


module.exports = router;