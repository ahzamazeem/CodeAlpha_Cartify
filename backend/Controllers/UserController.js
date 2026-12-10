const User = require('../Models/User');
const bcrypt = require('bcryptjs');

const getUsers = async (_req, res) => {
  try {
    const users = await User.find({}).select('name email role createdAt').sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const updateProfile = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'A valid name and email address are required.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    if (email !== user.email) {
      const emailInUse = await User.findOne({ email, _id: { $ne: user._id } });
      if (emailInUse) return res.status(400).json({ message: 'That email address is already in use.' });
    }

    if (newPassword) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{9,}$/;
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: 'Enter your current password to set a new password.' });
      }
      if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({ message: 'New password must be at least 9 characters and include uppercase, lowercase, a number and a symbol.' });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    user.name = name;
    user.email = email;
    if (req.file?.path) user.profileImage = req.file.path;
    await user.save();

    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, profileImage: user.profileImage || '' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getUsers, updateProfile };
