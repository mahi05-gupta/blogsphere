const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// Consistent response shape used by every auth endpoint, matching what the
// frontend AuthContext expects: { success, message, data: { token, user } }
const buildAuthResponse = (user) => ({
  token: generateToken(user._id),
  user: user.toPublicJSON(),
});

// @route  POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are all required.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({ name, email, password });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: buildAuthResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: buildAuthResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/auth/me
// Used on app load to restore the session from a stored token — this is what
// makes login survive a refresh and prevents stale/half-logged-in states.
const getMe = async (req, res, next) => {
  try {
    // req.user is set by the `protect` middleware
    return res.status(200).json({
      success: true,
      message: "Current user fetched",
      data: { user: req.user.toPublicJSON() },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
