const express = require("express");
const { getAccessToRoute } = require("../middlewares/authorization/auth");
const {
    saveQuestion,
    unsaveQuestion,
    saveAnswer,
    unsaveAnswer,
    getSavedQuestions,
    getSavedAnswers,
} = require("../controllers/bookmark");

const router = express.Router();

// Questions
router.post("/questions/:id", getAccessToRoute, saveQuestion);
router.delete("/questions/:id", getAccessToRoute, unsaveQuestion);
router.get("/questions", getAccessToRoute, getSavedQuestions);

// Answers
router.post("/answers/:id", getAccessToRoute, saveAnswer);
router.delete("/answers/:id", getAccessToRoute, unsaveAnswer);
router.get("/answers", getAccessToRoute, getSavedAnswers);

module.exports = router;

