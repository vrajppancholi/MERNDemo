const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");

router.post("/adduser", async (req, res) => {
  try {
    const newUser = new User({
      user_name: req.body.user_name,
      user_number: req.body.user_number,
      user_email: req.body.user_email,
      user_gender: req.body.user_gender,
      user_dob: bcrypt.hashSync(req.body.user_dob, 10),
      user_status: req.body.user_status,
    });

    const saveUser = await newUser.save();
    res.json(saveUser);
  } catch (error) {
    res.status(500).json({ error: error });
  }
});

// http://localhost:5000/api/user/viewusers
router.get("/viewusers", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ "Error ": error });
  }
});

// http://localhost:5000/api/user/viewusers/1
router.get("/viewusers/:id", async (req, res) => {
  const uid = req.params.id;
  try {
    const users = await User.findById(uid);
    res.json(users);
  } catch (error) {
    res.status(500).json({ "Error ": error });
  }
});

router.put("/updateuser/:id", async (req, res) => {
  const uid = req.params.id;
  try {
    const users = await User.findById(uid);
    res.json(users);
  } catch (error) {
    res.status(500).json({ "Error ": error });
  }
});
module.exports = router;
