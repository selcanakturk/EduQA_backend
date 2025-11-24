const User = require("../models/user");

const updateReputation = async (userId, points) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;
    user.reputation += points;
    await user.save();
  } catch (err) {
    console.error("Reputation update failed:", err);
  }
};

module.exports = { updateReputation };