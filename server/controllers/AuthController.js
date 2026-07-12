import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

// Helper: Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_jwt_secret_key_123', {
    expiresIn: '30d'
  });
};

// Helper: Send Mail (mock transporter or real nodemailer if configured)
const sendEmail = async (to, subject, text) => {
  try {
    // Attempt to use SMTP if configured, otherwise fallback to console log
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    });

    const info = await transporter.sendMail({
      from: '"AI Cloud Console" <no-reply@aicloudopt.com>',
      to,
      subject,
      text,
    });
    console.log(`Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.log(`[Email Service Bypass - Dev Mode] To: ${to} | Subject: ${subject} | Body: ${text}`);
    return false;
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Set first user in system as Admin, others default to standard selection
    const isFirstUser = (await User.count()) === 0;
    const assignedRole = isFirstUser ? 'Admin' : (role || 'Viewer');

    // Generate 6 digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      status: 'Pending',
      otp: {
        code: otpCode,
        expiresAt: otpExpires
      }
    });

    // Send OTP email
    await sendEmail(
      user.email,
      'Email Verification Code - AI Cloud Optimization',
      `Your verification code is: ${otpCode}. It expires in 10 minutes.`
    );

    return res.status(201).json({
      success: true,
      message: 'Registration initiated. Verification OTP sent to your email.',
      userId: user._id
    });
  } catch (error) {
    console.error('Register error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOtp = async (req, res) => {
  const { email, code } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.status === 'Active') {
      return res.status(400).json({ success: false, message: 'User is already verified' });
    }

    if (!user.otp || user.otp.code !== code || new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }

    // Mark user as active and clear OTP
    user.status = 'Active';
    user.otp = null;
    await user.save();

    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during OTP verification' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'Pending') {
      // Re-send OTP if they are still pending
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = {
        code: otpCode,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      };
      await user.save();
      await sendEmail(user.email, 'Email Verification Code - AI Cloud Optimization', `Your verification code is: ${otpCode}`);

      return res.status(403).json({
        success: false,
        message: 'Account not verified. A new verification OTP code has been sent to your email.',
        unverified: true
      });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended. Contact support.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Forgot Password Request
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account registered with this email' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    };
    await user.save();

    await sendEmail(
      user.email,
      'Password Reset Request - AI Cloud Console',
      `Your password reset code is: ${otpCode}. It expires in 10 minutes.`
    );

    return res.status(200).json({
      success: true,
      message: 'Reset instructions containing verification OTP sent to your email.'
    });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during request' });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, code, newPassword } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.otp || user.otp.code !== code || new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    }

    user.password = newPassword;
    user.otp = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset completed successfully. You can now login.'
    });
  } catch (error) {
    console.error('Reset password error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during password reset' });
  }
};

// @desc    Get Current User Profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user._id, {
      attributes: { exclude: ['password'] }
    });
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Profile fetch error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// @desc    Update Current User Profile / Settings
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  const { name, settings, avatar } = req.body;

  try {
    const user = await User.findByPk(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (avatar) user.avatar = avatar;
    if (settings) {
      user.settings = { ...user.settings, ...settings };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        settings: user.settings,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Profile update error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};
