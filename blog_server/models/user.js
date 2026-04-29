const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  user_name: {
    type: String,
    required: true,
  },
  user_number: {
    type: Number,
    required: true,
  },
  user_email: {
    type: String,
  },
  user_gender: {
    type: String,
    enum: ["Male", "Female"],
    default: "Male",
  },
  user_dob: {
    type: Date,
    required: true,
  },
  user_status: {
    type: String,
    enum: ["Pending", "Active", "Block", "Rejected"],
    default: "Pending",
  },
});
module.exports = mongoose.model("tbl_users", userSchema);
