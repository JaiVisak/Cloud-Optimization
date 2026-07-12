import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json({ success: true, users });
  } catch (error) {
    console.error('Fetch users error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching user list' });
  }
};

// @desc    Create a new user manually
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Viewer',
      status: 'Active' // Manual admin-created users are active immediately
    });

    await ActivityLog.create({
      userId: req.user._id,
      userName: req.user.name,
      action: 'User Created',
      details: `Created new user account: ${email} (${role})`,
      ipAddress: req.ip
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Create user error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error creating user' });
  }
};

// @desc    Update user details (Role/Status)
// @route   PUT /api/users/:id
// @access  Private (Admin only)
export const updateUser = async (req, res) => {
  const { role, status, name } = req.body;

  try {
    // Prevent modifying own admin user role to avoid locking oneself out
    if (req.user._id === req.params.id && role && role !== req.user.role) {
      return res.status(400).json({ success: false, message: 'You cannot change your own admin role' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (status) user.status = status;

    await user.save();

    await ActivityLog.create({
      userId: req.user._id,
      userName: req.user.name,
      action: 'User Updated',
      details: `Updated user account settings for ${user.email} (Role: ${user.role}, Status: ${user.status})`,
      ipAddress: req.ip
    });

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Update user error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating user profile' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res) => {
  try {
    if (req.user._id === req.params.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userEmail = user.email;
    await User.destroy({ where: { _id: req.params.id } });

    await ActivityLog.create({
      userId: req.user._id,
      userName: req.user.name,
      action: 'User Deleted',
      details: `Deleted user account: ${userEmail}`,
      ipAddress: req.ip
    });

    return res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting user account' });
  }
};

// @desc    Get activity logs
// @route   GET /api/users/activity-logs
// @access  Private
export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.findAll({
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    return res.status(200).json({ success: true, logs });
  } catch (error) {
    console.error('Fetch activity logs error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error retrieving logs' });
  }
};
