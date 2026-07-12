const jwt          = require('jsonwebtoken');
const crypto       = require('crypto');
const User         = require('../models/User.model');
const RefreshToken = require('../models/RefreshToken.model');
const Role         = require('../models/Role.model');
const { ROLE_PERMISSIONS } = require('../../../../shared/src/constants/permissions');
const { sendSuccess, sendCreated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

function generateAccessToken(user) {
  return jwt.sign(
    {
      userId:      user._id,
      email:       user.email,
      role:        user.role,
      permissions: user.permissions,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' },
  );
}

async function generateRefreshToken(userId, req) {
  const token     = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    token,
    userId,
    expiresAt,
    userAgent:  req.get('user-agent'),
    ipAddress:  req.ip,
  });

  return token;
}

async function register(req, res, next) {
  try {
    const { name, email, password, role = 'employee' } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return sendError(res, 'Email already registered', HTTP_STATUS.CONFLICT);
    }


    const permissions = ROLE_PERMISSIONS[role] || [];

    const user = await User.create({ name, email, password, role, permissions });

    const accessToken  = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user._id, req);

    return sendCreated(res, {
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, permissions },
    }, 'Registration successful');
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, isActive: true }).select('+password');
    if (!user) {
      return sendError(res, 'Invalid email or password', HTTP_STATUS.UNAUTHORIZED);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', HTTP_STATUS.UNAUTHORIZED);
    }


    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const accessToken  = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user._id, req);

    return sendSuccess(res, {
      accessToken,
      refreshToken,
      user: {
        id:          user._id,
        name:        user.name,
        email:       user.email,
        role:        user.role,
        permissions: user.permissions,
        avatar:      user.avatar,
      },
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return sendError(res, 'Refresh token required', HTTP_STATUS.BAD_REQUEST);
    }

    const stored = await RefreshToken.findOne({ token: refreshToken, isRevoked: false });
    if (!stored || stored.expiresAt < new Date()) {
      return sendError(res, 'Invalid or expired refresh token', HTTP_STATUS.UNAUTHORIZED);
    }

    const user = await User.findById(stored.userId);
    if (!user || !user.isActive) {
      return sendError(res, 'User not found or inactive', HTTP_STATUS.UNAUTHORIZED);
    }


    stored.isRevoked = true;
    await stored.save();

    const newAccessToken  = generateAccessToken(user);
    const newRefreshToken = await generateRefreshToken(user._id, req);

    return sendSuccess(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed');
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await RefreshToken.findOneAndUpdate({ token: refreshToken }, { isRevoked: true });
    }
    return sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const userId = req.headers['x-user-id'] || req.user?.userId;
    const user   = await User.findById(userId);
    if (!user) return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);
    return sendSuccess(res, user, 'User profile retrieved');
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const userId = req.headers['x-user-id'] || req.user?.userId;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId).select('+password');
    if (!user) return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return sendError(res, 'Current password is incorrect', HTTP_STATUS.BAD_REQUEST);

    user.password = newPassword;
    await user.save();


    await RefreshToken.updateMany({ userId }, { isRevoked: true });

    return sendSuccess(res, null, 'Password changed successfully. Please login again.');
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const userId = req.headers['x-user-id'] || req.user?.userId;
    const { name, email, bio, phone, department } = req.body;

    const user = await User.findById(userId);
    if (!user) return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);

    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) return sendError(res, 'Email already in use', HTTP_STATUS.CONFLICT);
      user.email = email;
    }

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (phone !== undefined) user.phone = phone;
    if (department !== undefined) user.department = department;

    await user.save();
    return sendSuccess(res, user, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
}

async function googleLogin(req, res, next) {
  try {
    const { token } = req.body;
    if (!token) return sendError(res, 'No token provided', HTTP_STATUS.BAD_REQUEST);

    const googleRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!googleRes.ok) return sendError(res, 'Failed to verify Google token', HTTP_STATUS.UNAUTHORIZED);

    const profile = await googleRes.json();
    const { email, name, picture } = profile;
    
    if (!email) return sendError(res, 'Google account has no email', HTTP_STATUS.BAD_REQUEST);

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ 
        name: name || 'Google User', 
        email, 
        password: crypto.randomBytes(16).toString('hex'), 
        role: 'employee', 
        avatar: picture 
      });
    }

    const accessToken  = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user._id, req);

    return sendSuccess(res, {
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    }, 'Google Login successful');
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, getMe, changePassword, updateProfile, googleLogin };
