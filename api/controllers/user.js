const User = require("../models/User.js");
const bcrypt = require("bcrypt");
const { createAccessToken } = require("../auth.js");

exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, mobileNo, password } = req.body || {};

    if (!firstName || !lastName || !email || !mobileNo || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Invalid Email" });
    }

    if (!/^\d{11}$/.test(mobileNo)) {
      return res.status(400).json({ error: "Invalid Mobile Number" });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      firstName,
      lastName,
      email,
      mobileNo,
      password: hashedPassword,
    });

    return res.status(201).json({ message: "Registered Successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed in Registration", details: err.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Invalid Email" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "No Email Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Email and password do not match" });
    }

    const token = createAccessToken(user);
    return res.status(200).json({ access: token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed in Login", details: err.message });
  }
};

module.exports.getProfile = (req, res) => {
  return User.findById(req.user.id)
    .select("-password")
    .then((user) => {
      if (!user) {
        return res.status(404).send({ error: "User not found" });
      }
      return res.status(200).send({ user });
    })
    .catch((error) =>
      res.status(500).send({ error: "Failed in Find", details: error })
    );
};

module.exports.setUserAsAdmin = (req, res) => {
  return User.findByIdAndUpdate(req.params.id, { isAdmin: true }, { new: true })
    .then((updatedUser) => {
      if (!updatedUser) {
        return res.status(404).send({ error: "User not Found" });
      }
      return res.status(200).send({ updatedUser });
    })
    .catch((error) =>
      res.status(500).send({ error: "Failed in Find", details: error })
    );
};

module.exports.updatePassword = (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword) {
    return res.status(400).send({ error: "New password is required" });
  }

  return bcrypt
    .hash(newPassword, 10)
    .then((hashedPassword) =>
      User.findByIdAndUpdate(req.user.id, { password: hashedPassword })
    )
    .then((user) => {
      if (!user) {
        return res.status(404).send({ error: "User not found" });
      }
      return res.status(201).send({ message: "Password reset successfully" });
    })
    .catch((error) =>
      res.status(500).send({ error: "Failed in Find", details: error })
    );
};
