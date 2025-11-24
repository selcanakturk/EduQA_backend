const User = require('../models/user');
const asyncErrorWrapper = require('express-async-handler');


const getSingleUser = asyncErrorWrapper(async (req, res, next) => {
    const {id} = req.params;

    const user = await User.findById(id);
   
    res.status(200).json({
        success: true,
        data: user
    });
});

const getAllUsers = asyncErrorWrapper(async (req, res, next) => {
    res.status(200).json(res.queryResults);
  });

module.exports = {
    getSingleUser,
    getAllUsers
};