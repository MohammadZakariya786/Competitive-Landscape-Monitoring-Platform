const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/sendResponse');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return sendError(res, 'Email already registered', 400);
    const user = new User({ name, email, password });
    await user.save();
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return sendSuccess(res, { token, user: { id: user._id, name, email } }, 'Registered', 201);
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return sendError(res, 'Invalid credentials', 401);
    const match = await user.comparePassword(password);
    if (!match) return sendError(res, 'Invalid credentials', 401);
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return sendSuccess(res, { token, user: { id: user._id, name: user.name, email } }, 'Logged in');
  } catch (err) { next(err); }
};
