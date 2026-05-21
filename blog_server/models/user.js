const mongoose = require("mongoose");

// Define the schema (structure) for the users collection in MongoDB
const userSchema = new mongoose.Schema(
  {
    user_name: {
      type: String,
      required: [true, "Name is required"], // Custom error message on validation fail
      trim: true, // Remove leading/trailing spaces
    },

    user_number: {
      type: Number,
      required: [true, "Phone number is required"],
    },

    user_email: {
      type: String,
      trim: true,
      lowercase: true, // Always store email in lowercase
    },

    user_gender: {
      type: String,
      enum: {
        values: ["Male", "Female"], // Only these two values allowed
        message: "Gender must be Male or Female",
      },
      default: "Male",
    },

    user_dob: {
      type: Date, // Store as actual Date — never hash this!
      required: [true, "Date of birth is required"],
    },

    user_password: {
      type: String,
      required: [true, "Password is required"], // bcrypt hash stored here (not dob!)
    },

    user_status: {
      type: String,
      enum: {
        values: ["Pending", "Active", "Block", "Rejected"],
        message: "Invalid status value",
      },
      default: "Pending",
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  },
);

// Export model bound to "tbl_users" collection
module.exports = mongoose.model("tbl_users", userSchema);
