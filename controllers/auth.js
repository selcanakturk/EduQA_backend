const User = require("../models/user");
const CustomError = require("../helpers/error/customError");
const asyncErrorWrapper = require("express-async-handler");
const { sendJwtToClient } = require("../helpers/authorization/tokenHelpers");
const {
  validateUserInput,
  comparePassword,
} = require("../helpers/input/inputHelpers");
const sendEmail = require("../helpers/libraries/sendEmail");
const register = asyncErrorWrapper(async (req, res, next) => {
  const { name, email, password, role, department, branch } = req.body;
  const user = await User.create({
    name,
    email,
    password,
    role,
    department: role === "student" ? department : "",
    branch: role === "teacher" ? branch : "",
  });
  sendJwtToClient(user, res);
});
const login = asyncErrorWrapper(async (req, res, next) => {
  const { email, password } = req.body;
  if (!validateUserInput(email, password)) {
    return next(new CustomError("Please check your inputs", 400));
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new CustomError("User not found", 400));
  }
  const isPasswordCorrect = comparePassword(password, user.password);

  if (!isPasswordCorrect) {
    return next(new CustomError("Please check your credentials", 400));
  }
  user.password = undefined;
  sendJwtToClient(user, res);
});

const logout = asyncErrorWrapper(async (req, res, next) => {
  return res
    .status(200)
    .cookie("access_token", "", {
      httpOnly: true,
      expires: new Date(Date.now()),
      secure: process.env.NODE_ENV !== "development",
    })
    .json({
      success: true,
      message: "Logout successful",
    });
});

const getUser = asyncErrorWrapper(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new CustomError("User not found", 404));
  }

  const userData = {
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    branch: user.branch,
    reputation: user.reputation,
    profile_image: user.profile_image,
    savedQuestions: user.savedQuestions || [],
    savedAnswers: user.savedAnswers || [],
    createdAt: user.createdAt,
  };

  res.json({
    success: true,
    data: userData,
  });
});
const imageUpload = asyncErrorWrapper(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { profile_image: req.savedProfileImage },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: "Image Upload Successful",
    data: user,
  });
});
const forgotPassword = asyncErrorWrapper(async (req, res, next) => {
  const resetEmail = req.body.email;
  const user = await User.findOne({ email: resetEmail });

  if (!user) {
    return next(new CustomError("There is no user with that email", 400));
  }
  const resetPasswordToken = user.getResetPasswordTokenFromUser();
  await user.save();

  const resetPasswordUrl = `http://localhost:5001/api/auth/resetpassword/${resetPasswordToken}`;

  const emailTemplate = `
    <h3>Reset Your Password</h3>
    <p>This link will expire in 1 hour.</p>
    <a href="${resetPasswordUrl}" target="_blank">${resetPasswordUrl}</a>
  `;
  try {
    await sendEmail({
      from: process.env.SMTP_USER,
      to: resetEmail,
      subject: "Reset Your Password",
      html: emailTemplate,
    });

    return res.status(200).json({
      success: true,
      message: "Email sent successfully",
    });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return next(new CustomError("Email could not be sent", 500));
  }
});
const resetPassword = asyncErrorWrapper(async (req, res, next) => {
  const { resetPasswordToken } = req.params;
  const { password } = req.body;

  //const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
  if (!resetPasswordToken) {
    return next(new CustomError("Plese provide a valid token", 400));
  }
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new CustomError("Invalid or expired token", 400));
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Reset Password Process Successful",
  });
});
const editDetails = asyncErrorWrapper(async (req, res, next) => {
  const updateData = req.body;

  if (Object.keys(updateData).length === 0) {
    return next(
      new CustomError("Please provide at least one field to update", 400)
    );
  }
  const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!updatedUser) {
    return next(new CustomError("User not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Information updated successfully",
    data: updatedUser,
  });
});

module.exports = {
  register,
  login,
  getUser,
  logout,
  imageUpload,
  forgotPassword,
  resetPassword,
  editDetails,
};
