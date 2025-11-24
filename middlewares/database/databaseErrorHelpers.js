const User = require('../../models/user');
const Question = require("../../models/question");
const Answer = require("../../models/answer");
const asyncErrorWrapper = require('express-async-handler');
const CustomError = require('../../helpers/error/customError');

const checkUserExits =  asyncErrorWrapper(async(req, res,next)=>{
    const {id} = req.params;
    const user = await User.findById(id);

    if(!user){
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }
    req.user = user;
    next();
});

const checkQuestionExist = asyncErrorWrapper(async (req, res, next) => {
    const question_id = req.params.id || req.params.question_id;
  
    const question = await Question.findById(question_id);
  
    if (!question) {
      return next(new CustomError("There is no question with this id", 404));
    }
  
    next();
  });

  const checkQuestionAndAnswerExist = asyncErrorWrapper(async (req, res, next) => {
    const question_id = req.params.question_id;
    const answer_id = req.params.answer_id;

    const answer = await Answer.findOne({
        _id: answer_id,
        question : question_id
    });
    if (!answer) {
      return next(new CustomError("There is no answer with this id", 404));
    }
    next();
  });  
module.exports ={
    checkUserExits,
    checkQuestionExist,
    checkQuestionAndAnswerExist
};