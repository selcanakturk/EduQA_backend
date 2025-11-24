const express = require('express');
const { askNewQuestion, getAllQuestions, getMyQuestions, getSingleQuestion, editQuestion, deleteQuestion, likeQuestion, undoLikeQuestion, markAsSolved, markAsUnsolved } = require("../controllers/question");
const { getAccessToRoute, getQuestionOwnerAccess } = require("../middlewares/authorization/auth");
const { checkQuestionExist } = require("../middlewares/database/databaseErrorHelpers");
const questionQueryMiddleware = require("../middlewares/query/questionQueryMiddleware");
const Question = require("../models/question");
const answer = require("./answer");
const fileUpload = require("../middlewares/libraries/fileUpload");

const router = express.Router();

router.get("/", questionQueryMiddleware(Question, {
    population: {
        path: "user",
        select: "name profile_image"
    }
}), getAllQuestions);
router.get("/my-questions", [getAccessToRoute], getMyQuestions);
router.get("/:id", checkQuestionExist, getSingleQuestion);
router.post("/ask", [getAccessToRoute, fileUpload.array("attachments", 5)], askNewQuestion);
router.put("/:id/edit", [getAccessToRoute, checkQuestionExist, getQuestionOwnerAccess, fileUpload.array("attachments", 5)], editQuestion);
router.delete("/:id", [getAccessToRoute, checkQuestionExist, getQuestionOwnerAccess], deleteQuestion);
router.put("/:id/like", [getAccessToRoute, checkQuestionExist], likeQuestion);
router.put("/:id/undo_like", [getAccessToRoute, checkQuestionExist], undoLikeQuestion);
router.put("/:id/solve", [getAccessToRoute, checkQuestionExist], markAsSolved);
router.put("/:id/unsolve", [getAccessToRoute, checkQuestionExist], markAsUnsolved);
router.use("/:question_id/answers", checkQuestionExist, answer);
module.exports = router;