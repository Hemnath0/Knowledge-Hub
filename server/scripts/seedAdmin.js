const User = require('../models/User');
const config = require('../config');

const seedAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const admin = new User({
      email: config.ADMIN_EMAIL,
      password: config.ADMIN_PASSWORD,
      name: 'Admin User',
      role: 'admin'
    });

    await admin.save();
    console.log('Admin user created successfully');
    console.log(`Admin Email: ${config.ADMIN_EMAIL}`);
    console.log(`Admin Password: ${config.ADMIN_PASSWORD}`);
    console.log('⚠️  IMPORTANT: Change the admin password after first login!');
    
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  }
};

module.exports = { seedAdmin };
