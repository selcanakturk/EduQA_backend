const User = require('../models/user');
const asyncErrorWrapper = require('express-async-handler');
const CustomError = require('../helpers/error/customError');

const blockUser = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    return next(new CustomError("User not found", 404));
  }
  if (user.role === "admin") {
    return next(new CustomError("Admins cannot be blocked", 400));
  }

  user.blocked = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: `${user.name} has been blocked.`,
  });

  });
  const unblockUser = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
  
    const user = await User.findById(id);
    if (!user) {
      return next(new CustomError("User not found", 404));
    }
  
    user.blocked = false;
    await user.save();
  
    res.status(200).json({
      success: true,
      message: `${user.name}'s block has been removed.`,
    });
  });

  const deleteUser = asyncErrorWrapper(async (req, res, next) => {
    const { id } = req.params;
  
    const user = await User.findById(id);
    if (!user) {
      return next(new CustomError("User not found", 404));
    }
  
    if (user.role === "admin") {
      return next(new CustomError("Admins cannot be deleted", 400));
    }
  
    await User.findByIdAndDelete(id);
  
    res.status(200).json({
      success: true,
      message: `${user.name} has been deleted successfully.`,
    });
  });


module.exports = {
    blockUser,
    unblockUser,
    deleteUser
  };