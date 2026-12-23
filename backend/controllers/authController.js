const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isDbConnected } = require('../config/db');
const { config } = require('../config/env');
const { cleanString, normalizeLanguage } = require('../utils/sanitize');

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    preferredLanguage: user.preferredLanguage,
    state: user.state,
    district: user.district,
    ageRange: user.ageRange,
    occupation: user.occupation,
    educationLevel: user.educationLevel,
    notifications: user.notifications,
    privacy: user.privacy,
  };
}

async function register(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        message: 'MongoDB is not connected. Continue in Guest Demo Mode or configure MONGODB_URI in backend/.env.',
      });
    }

    const name = cleanString(req.body.name, 100);
    const email = cleanString(req.body.email, 160).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const state = cleanString(req.body.state || 'Maharashtra', 80);

    if (!name || !email || password.length < 6) {
      return res.status(400).json({ message: 'Valid name, email, and password (min 6 chars) are required.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      state,
      preferredLanguage: normalizeLanguage(req.body.preferredLanguage),
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        message: 'MongoDB is not connected. Continue in Guest Demo Mode or configure MONGODB_URI in backend/.env.',
      });
    }

    const email = cleanString(req.body.email, 160).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, publicUser };
