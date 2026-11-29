const Notification = require("../models/Notification");

// =====================================================
// GET /api/notifications
// List the logged-in user's notifications, most recent first.
// =====================================================

const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);

    const filter = { recipient: req.user._id };

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate("sender", "name profilePic")
        .populate("post", "title"),

      Notification.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Notifications fetched",
      data: {
        notifications: notifications
          .filter((n) => n.sender) // skip if the sender account was deleted
          .map((n) => ({
            _id: n._id,
            type: n.type,
            message: n.message,
            read: n.read,
            sender: {
              _id: n.sender._id,
              name: n.sender.name,
              profilePic: n.sender.profilePic,
            },
            post: n.post ? { _id: n.post._id, title: n.post.title } : null,
            comment: n.comment || null,
            createdAt: n.createdAt,
          })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET /api/notifications/unread-count
// =====================================================

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      read: false,
    });

    return res.status(200).json({
      success: true,
      data: { count },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// PUT /api/notifications/mark-all-read
// =====================================================

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// PUT /api/notifications/:id/read
// Mark a single notification as read (called when the user clicks it,
// right before navigating to whatever it points to).
// =====================================================

const markOneRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAllRead,
  markOneRead,
};