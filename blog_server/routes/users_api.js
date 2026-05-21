// ─────────────────────────────────────────────
// FILE: routes/users_api.js
// BASE URL (local):      http://localhost:5000/api/user
// BASE URL (production): http://sunshineproduct.in/mernstack/api/user
// ─────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// ═══════════════════════════════════════════════════════
// POST /api/user/adduser
// Add a new user
//
// Postman → POST → http://localhost:5000/api/user/adduser
// Body (raw JSON):
// {
//   "user_name": "Vraj Shah",
//   "user_number": 8200043151,
//   "user_email": "vraj@example.com",
//   "user_gender": "Male",
//   "user_dob": "1999-02-24",
//   "user_password": "vraj123",
//   "user_status": "Pending"
// }
// ═══════════════════════════════════════════════════════
router.post("/adduser", async (req, res) => {
  try {
    const {
      user_name,
      user_number,
      user_email,
      user_gender,
      user_dob,
      user_password,
      user_status,
    } = req.body;

    // Check required fields before hitting the database
    if (!user_name || !user_number || !user_dob || !user_password) {
      return res.status(400).json({
        success: false,
        message:
          "user_name, user_number, user_dob, and user_password are required",
      });
    }

    // Hash the password with salt rounds = 10
    // bcrypt is ONE-WAY — you can verify but never reverse it
    const hashedPassword = await bcrypt.hash(user_password, 10);

    const newUser = new User({
      user_name,
      user_number,
      user_email,
      user_gender,
      user_dob: new Date(user_dob), // Convert "1999-02-24" string → JS Date
      user_password: hashedPassword,
      user_status,
    });

    const savedUser = await newUser.save();

    // Strip password before sending response — never expose hashes to client
    const userObj = savedUser.toObject();
    delete userObj.user_password;

    return res.status(201).json({
      success: true,
      message: "User added successfully",
      data: userObj,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// GET /api/user/viewusers
// Get all users
//
// Postman → GET → http://localhost:5000/api/user/viewusers
// ═══════════════════════════════════════════════════════
router.get("/viewusers", async (req, res) => {
  try {
    // .select("-user_password") = exclude password field from result
    // .sort({ createdAt: -1 }) = newest first
    const users = await User.find()
      .select("-user_password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// GET /api/user/viewusers/:id
// Get single user by MongoDB _id
//
// Postman → GET → http://localhost:5000/api/user/viewusers/PUT_ID_HERE
// ═══════════════════════════════════════════════════════
router.get("/viewusers/:id", async (req, res) => {
  try {
    const uid = req.params.id;

    // Validate MongoDB ObjectId format before querying — avoids ugly CastError
    if (!mongoose.Types.ObjectId.isValid(uid)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user ID format" });
    }

    const user = await User.findById(uid).select("-user_password");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// PUT /api/user/updateuser/:id
// Update user — send only the fields you want to change
//
// Postman → PUT → http://localhost:5000/api/user/updateuser/PUT_ID_HERE
// Body (raw JSON):
// {
//   "user_status": "Active",
//   "user_email": "new@example.com"
// }
// ═══════════════════════════════════════════════════════
router.put("/updateuser/:id", async (req, res) => {
  try {
    const uid = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(uid)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user ID format" });
    }

    const {
      user_name,
      user_number,
      user_email,
      user_gender,
      user_dob,
      user_password,
      user_status,
    } = req.body;

    // Build update object dynamically — only include fields that were actually sent
    const updateData = {};
    if (user_name) updateData.user_name = user_name;
    if (user_number) updateData.user_number = user_number;
    if (user_email) updateData.user_email = user_email;
    if (user_gender) updateData.user_gender = user_gender;
    if (user_dob) updateData.user_dob = new Date(user_dob);
    if (user_status) updateData.user_status = user_status;

    // Re-hash password if user is changing it
    if (user_password) {
      updateData.user_password = await bcrypt.hash(user_password, 10);
    }

    if (Object.keys(updateData).length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No fields provided to update" });
    }

    // new: true        → return updated document (not old one)
    // runValidators: true → run schema enum/type checks on update too
    const updatedUser = await User.findByIdAndUpdate(uid, updateData, {
      new: true,
      runValidators: true,
    }).select("-user_password");

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// DELETE /api/user/deleteuser/:id
// Delete user by MongoDB _id
//
// Postman → DELETE → http://localhost:5000/api/user/deleteuser/PUT_ID_HERE
// ═══════════════════════════════════════════════════════
router.delete("/deleteuser/:id", async (req, res) => {
  try {
    const uid = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(uid)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user ID format" });
    }

    const deletedUser =
      await User.findByIdAndDelete(uid).select("-user_password");

    if (!deletedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

module.exports = router;
