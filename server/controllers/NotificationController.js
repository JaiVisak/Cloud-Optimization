import { Op } from 'sequelize';
import Notification from '../models/Notification.js';

// @desc    Get all notifications (unread first)
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: {
        [Op.or]: [
          { userId: req.user._id },
          { userId: null }
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ success: true, notifications });
  } catch (error) {
    console.error('Fetch notifications error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error loading notifications' });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json({ success: true, notification });
  } catch (error) {
    console.error('Read notification error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating notification status' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
export const markAllRead = async (req, res) => {
  try {
    await Notification.update(
      { read: true },
      {
        where: {
          [Op.or]: [
            { userId: req.user._id },
            { userId: null }
          ],
          read: false
        }
      }
    );
    return res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all read error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating notifications' });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    await Notification.destroy({ where: { _id: req.params.id } });
    return res.status(200).json({ success: true, message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Delete notification error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting notification' });
  }
};
