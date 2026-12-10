const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./Config/DbConfig');
const User = require('./Models/User');

dotenv.config({ path: path.join(__dirname, '.env') });

const getAdminConfig = () => {
  const name = String(process.env.ADMIN_NAME || 'Cartify Admin').trim();
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set a valid ADMIN_EMAIL in backend/.env.');
  }
  if (name.length < 1 || name.length > 100) {
    throw new Error('ADMIN_NAME must be between 1 and 100 characters.');
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{12,}$/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be 12+ characters and include uppercase, lowercase, a number, and one of @$!%*?&.');
  }

  return { name, email, password };
};

async function seedAdmin() {
  try {
    const { name, email, password } = getAdminConfig();
    await connectDB();

    const passwordHash = await bcrypt.hash(password, 12);
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      existingUser.name = process.env.ADMIN_NAME?.trim() || existingUser.name || name;
      existingUser.password = passwordHash;
      existingUser.role = 'admin';
      await existingUser.save();
      console.log(`Updated ${email} as an admin account.`);
    } else {
      await User.create({ name, email, password: passwordHash, role: 'admin' });
      console.log(`Created admin account for ${email}.`);
    }
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

seedAdmin().catch(error => {
  console.error(`Admin seed failed: ${error.message}`);
  process.exitCode = 1;
});
