const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const adminEmail = 'karthikks@localfind.com';
    const existing = await User.findOne({ email: adminEmail });

    if (!existing) {
      await User.create({
        name: 'Karthik KS',
        email: adminEmail,
        password: 'karthikks6',
        role: 'creator',
        isActive: true
      });
      console.log('✅ Default admin account created: karthikks@localfind.com');
    } else {
      console.log('ℹ️  Admin account already exists.');
    }
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
  }
};

module.exports = seedAdmin;
